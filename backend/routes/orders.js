import { protect, adminOnly } from "../middleware/auth.js";
import { Router } from "express";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

const router = Router();

router.post("/", protect, async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const {
      customer,
      deliveryAddress,
      items,
      paymentMethod = "COD"
    } = req.body;

if (paymentMethod !== "COD") {
  return res.status(400).json({
    message: "Currently, only Cash on Delivery is available."
  });
}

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

    let createdOrder;

    await session.withTransaction(async () => {
      const products = await Product.find({
        _id: { $in: [...quantities.keys()] },
        isActive: true
      }).session(session);

      if (products.length !== quantities.size) {
        throw new Error("One or more products are unavailable.");
      }

      let totalAmount = 0;

      const orderItems = products.map(product => {
        const quantity = quantities.get(String(product._id));

        if (product.stock < quantity) {
          throw new Error(`Insufficient stock for ${product.name}`);
        }

        totalAmount += product.price * quantity;

        return {
          productId: product._id,
          name: product.name,
          price: product.price,
          quantity,
          image: product.image
        };
      });

      for (const item of orderItems) {
        const result = await Product.updateOne(
          {
            _id: item.productId,
            stock: { $gte: item.quantity },
            isActive: true
          },
          {
            $inc: { stock: -item.quantity }
          },
          { session }
        );

        if (result.modifiedCount !== 1) {
          throw new Error(
            "Stock changed while placing your order. Please try again."
          );
        }
      }

      const orders = await Order.create(
        [{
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
          paymentMethod
        }],
        { session }
      );

      createdOrder = orders[0];
    });

    return res.status(201).json({
      message: "Order placed successfully!",
      order: createdOrder
    });

  } catch (error) {
    console.error("Order creation error:", error);

    return res.status(400).json({
      message: error.message || "Could not place order."
    });

  } finally {
    await session.endSession();
  }
});
// Get orders of the logged-in user
router.get("/mine", protect, async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user._id
    }).sort({ createdAt: -1 });

    return res.status(200).json({ orders });

  } catch (error) {
    console.error("Fetch orders error:", error);

    return res.status(500).json({
      message: "Could not fetch your orders."
    });
  }
});
// Admin: Get all orders
router.get("/all", protect, adminOnly, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({ orders });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch orders",
      error: error.message
    });
  }
});
// Admin: Update order status
router.patch("/:id/status", protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Placed",
      "Processing",
      "Shipped",
      "Delivered",
      "Cancelled"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid order status"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid order ID"
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    return res.status(200).json({
      message: "Order status updated successfully",
      order
    });

  } catch (error) {
    return res.status(500).json({
      message: "Failed to update order status",
      error: error.message
    });
  }
});
export default router;
