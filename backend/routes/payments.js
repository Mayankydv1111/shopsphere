
import { Router } from "express";
import crypto from "crypto";
import mongoose from "mongoose";
import Razorpay from "razorpay";

import Order from "../models/Order.js";
import Product from "../models/Product.js";
import { protect } from "../middleware/auth.js";

const router = Router();
async function finalizePaidOrder({
  razorpayOrderId,
  razorpayPaymentId
}) {
  const session = await mongoose.startSession();

  try {
    let completedOrder = null;

    await session.withTransaction(async () => {
      const currentOrder = await Order.findOne({
        razorpayOrderId,
        paymentMethod: "ONLINE",
        paymentStatus: "Pending"
      }).session(session);

      if (!currentOrder) {
        const existingOrder = await Order.findOne({
          razorpayOrderId,
          paymentMethod: "ONLINE",
          paymentStatus: "Paid",
          razorpayPaymentId
        }).session(session);

        if (existingOrder) {
          completedOrder = existingOrder;
          return;
        }

        throw new Error("Order is unavailable or already processed.");
      }

      for (const item of currentOrder.items) {
        const result = await Product.updateOne(
          {
            _id: item.productId,
            isActive: true,
            stock: { $gte: item.quantity }
          },
          {
            $inc: { stock: -item.quantity }
          },
          { session }
        );

        if (result.modifiedCount !== 1) {
          throw new Error(`Insufficient stock for ${item.name}.`);
        }
      }

      currentOrder.paymentStatus = "Paid";
      currentOrder.razorpayPaymentId = razorpayPaymentId;
      currentOrder.status = "Placed";

      await currentOrder.save({ session });
      completedOrder = currentOrder;
    });

    return completedOrder;
  } finally {
    await session.endSession();
  }
}

function getRazorpay() {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw new Error("Razorpay keys are not configured in backend .env");
  }

  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
  });
}

// POST /api/payments/create-order
// Creates a pending ShopSphere order and its Razorpay order.
router.post("/create-order", protect, async (req, res) => {
  let shopOrder;

  try {
    const { customer, deliveryAddress, items } = req.body;

    if (
      !customer?.name?.trim() ||
      !customer?.email?.trim() ||
      !customer?.phone?.trim() ||
      !deliveryAddress?.address?.trim() ||
      !deliveryAddress?.city?.trim() ||
      !deliveryAddress?.state?.trim() ||
      !deliveryAddress?.pincode?.trim() ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return res.status(400).json({
        message: "Please provide all required order details."
      });
    }

    // Validate and combine duplicate product IDs.
    const quantities = new Map();

    for (const item of items) {
      if (
        !mongoose.isValidObjectId(item.productId) ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1
      ) {
        return res.status(400).json({
          message: "Invalid product or quantity."
        });
      }

      const id = String(item.productId);
      quantities.set(id, (quantities.get(id) || 0) + item.quantity);
    }

    // Always use database prices, never frontend prices.
    const products = await Product.find({
      _id: { $in: [...quantities.keys()] },
      isActive: true
    });

    if (products.length !== quantities.size) {
      return res.status(400).json({
        message: "One or more products are unavailable."
      });
    }

    let totalAmount = 0;

    const orderItems = products.map(product => {
      const quantity = quantities.get(String(product._id));

      if (product.stock < quantity) {
        throw new Error(`Insufficient stock for ${product.name}`);
      }

      totalAmount += Number(product.price) * quantity;

      return {
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity,
        image: product.image
      };
    });

    totalAmount = Math.round(totalAmount * 100) / 100;

    if (!Number.isFinite(totalAmount) || totalAmount <= 0 || totalAmount > 500000) {
      return res.status(400).json({
        message: "Order amount is invalid."
      });
    }

    const razorpay = getRazorpay();

    // Create the internal ShopSphere order first.
    shopOrder = await Order.create({
      user: req.user._id,
      customer: {
        name: customer.name.trim(),
        email: customer.email.trim().toLowerCase(),
        phone: customer.phone.trim()
      },
      deliveryAddress: {
        address: deliveryAddress.address.trim(),
        city: deliveryAddress.city.trim(),
        state: deliveryAddress.state.trim(),
        pincode: deliveryAddress.pincode.trim()
      },
      items: orderItems,
      totalAmount,
      paymentMethod: "ONLINE",
      paymentStatus: "Pending"
    });

    // Create the corresponding Razorpay order.
    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(totalAmount * 100),
      currency: "INR",
      receipt: `ss_${shopOrder._id}`
    });

    shopOrder.razorpayOrderId = razorpayOrder.id;
    await shopOrder.save();

    return res.status(201).json({
      message: "Payment order created.",
      shopOrderId: shopOrder._id,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID
    });

  } catch (error) {
    // Remove the pending internal order if Razorpay order creation failed.
    if (shopOrder && !shopOrder.razorpayOrderId) {
      await Order.findByIdAndDelete(shopOrder._id).catch(() => {});
    }

    console.error("Razorpay order creation error:", error);

    return res.status(400).json({
      message: error.message || "Payment order creation failed."
    });
  }
});


// POST /api/payments/verify
// Verifies payment and finalizes the ShopSphere order.
router.post("/verify", protect, async (req, res) => {
  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature
  } = req.body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({
      verified: false,
      message: "Payment verification details are incomplete."
    });
  }

  let session;

  try {
    const razorpay = getRazorpay();

    // Find the order belonging to this logged-in user.
    const shopOrder = await Order.findOne({
      razorpayOrderId: razorpay_order_id,
      user: req.user._id,
      paymentMethod: "ONLINE"
    });

    if (!shopOrder) {
      return res.status(404).json({
        verified: false,
        message: "ShopSphere order not found."
      });
    }

    // Verify the Razorpay signature using the server-side secret.
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const expectedBuffer = Buffer.from(expectedSignature);
    const receivedBuffer = Buffer.from(razorpay_signature);

    const signatureValid =
      expectedBuffer.length === receivedBuffer.length &&
      crypto.timingSafeEqual(expectedBuffer, receivedBuffer);

    if (!signatureValid) {
      return res.status(400).json({
        verified: false,
        message: "Invalid payment signature."
      });
    }

    // Prevent duplicate processing of an already-paid order.
    if (shopOrder.paymentStatus === "Paid") {
      return res.json({
        verified: true,
        message: "Payment was already verified.",
        order: shopOrder
      });
    }

    // Confirm the payment directly with Razorpay.
    const payment = await razorpay.payments.fetch(razorpay_payment_id);

    if (
      payment.order_id !== razorpay_order_id ||
      payment.status !== "captured" ||
      payment.amount !== Math.round(shopOrder.totalAmount * 100) ||
      payment.currency !== "INR"
    ) {
      return res.status(400).json({
        verified: false,
        message: "Payment is not captured or payment details do not match."
      });
    }

    const completedOrder = await finalizePaidOrder({
  razorpayOrderId: razorpay_order_id,
  razorpayPaymentId: razorpay_payment_id
});

return res.json({
  verified: true,
  message: "Payment verified and order placed successfully.",
  order: completedOrder
});

  } catch (error) {
    console.error("Payment verification error:", error);

    return res.status(400).json({
      verified: false,
      message: error.message || "Payment verification failed."
    });

  }
});


// POST /api/payments/webhook
// Verifies Razorpay notifications and updates ShopSphere orders.
router.post("/webhook", async (req, res) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!webhookSecret) {
      console.error("Razorpay webhook secret is not configured.");
      return res.status(500).json({
        message: "Webhook configuration error."
      });
    }

    // Webhook signature must be checked against the original raw body.
    console.log("Webhook body is Buffer:", Buffer.isBuffer(req.body));
console.log("Webhook signature present:", !!req.headers["x-razorpay-signature"]);
    if (!Buffer.isBuffer(req.body)) {
      return res.status(400).json({
        message: "Invalid webhook request body."
      });
    }

    const receivedSignature = req.headers["x-razorpay-signature"];

    if (!receivedSignature) {
      return res.status(400).json({
        message: "Missing webhook signature."
      });
    }

    const expectedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(req.body)
      .digest("hex");

   const expectedBuffer = Buffer.from(expectedSignature, "hex");
const receivedBuffer = Buffer.from(receivedSignature, "hex");

const signatureValid =
  /^[a-f0-9]{64}$/i.test(receivedSignature) &&
  expectedBuffer.length === receivedBuffer.length &&
  crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
console.log("Webhook signature valid:", signatureValid);

    if (!signatureValid) {
      return res.status(400).json({
        message: "Invalid webhook signature."
      });
    }

    const eventData = JSON.parse(req.body.toString("utf8"));
    const event = eventData.event;

    console.log("Verified Razorpay webhook event:", event);

    // Handle successful payment.
    if (event === "payment.captured") {
      const payment = eventData.payload?.payment?.entity;

      if (!payment?.order_id || !payment?.id) {
        return res.status(400).json({
          message: "Payment details missing from webhook."
        });
      }

      const completedOrder = await finalizePaidOrder({
        razorpayOrderId: payment.order_id,
        razorpayPaymentId: payment.id
      });

      console.log(
        "Webhook marked order as paid:",
        completedOrder._id
      );

      return res.status(200).json({
        received: true,
        message: "Payment captured and order updated."
      });
    }

    // Handle failed payment without overwriting a successful payment.
    if (event === "payment.failed") {
      const payment = eventData.payload?.payment?.entity;

      if (payment?.order_id) {
        await Order.updateOne(
          {
            razorpayOrderId: payment.order_id,
            paymentMethod: "ONLINE",
            paymentStatus: "Pending"
          },
          {
            $set: {
              paymentStatus: "Failed"
            }
          }
        );
      }

      return res.status(200).json({
        received: true,
        message: "Payment failure event processed."
      });
    }

    // Acknowledge other valid events without changing the order.
    return res.status(200).json({
      received: true,
      message: "Event acknowledged."
    });

  } catch (error) {
    console.error("Razorpay webhook processing error:", error);

    // Non-2xx response allows Razorpay to retry the webhook.
    return res.status(500).json({
      received: false,
      message: "Webhook processing failed."
    });
  }
});


export default router;
