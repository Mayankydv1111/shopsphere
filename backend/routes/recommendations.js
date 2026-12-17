import { Router } from "express";
import Product from "../models/Product.js";
import Interaction from "../models/Interaction.js";

// Educational hybrid baseline: categories from recent interactions + popular products.
// A trained collaborative-filtering model can replace/augment this service later.
const router = Router();

router.get("/", async (req, res) => {
  try {
    const sessionId = String(req.query.sessionId || "anonymous");
    const recent = await Interaction.find({ sessionId }).sort({ createdAt: -1 }).limit(20);
    const categories = [...new Set(recent.map(x => x.category).filter(Boolean))];
    const filter = { isActive: true };
    if (categories.length) filter.category = { $in: categories };
    let products = await Product.find(filter).sort({ rating: -1, numReviews: -1 }).limit(12);
    if (products.length < 6) {
      products = await Product.find({ isActive: true }).sort({ rating: -1, numReviews: -1 }).limit(12);
    }
    res.json({ strategy: categories.length ? "interest-plus-popularity" : "popular", products });
  } catch {
    res.status(500).json({ message: "Could not generate recommendations" });
  }
});

export default router;
