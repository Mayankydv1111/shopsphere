import { Router } from "express";
import Interaction from "../models/Interaction.js";
import Product from "../models/Product.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.post("/", async (req, res) => {
  try {
    const { productId, type = "view", sessionId = "anonymous" } = req.body;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found" });
    const userId = req.headers.authorization?.startsWith("Bearer ")
      ? undefined : null;
    // Optional auth: user ID is attached only when a valid token is supplied by a later auth-aware implementation.
    await Interaction.create({ product: product._id, category: product.category, type, sessionId, user: userId });
    res.status(201).json({ ok: true });
  } catch {
    res.status(400).json({ message: "Could not record interaction" });
  }
});

export default router;
