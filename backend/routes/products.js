
import { Router } from "express";
import Product from "../models/Product.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

// Admin: Get all products, including inactive products
router.get("/admin/all", protect, adminOnly, async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json({ products });
  } catch {
    res.status(500).json({ message: "Could not load products" });
  }
});

// Admin: Add a new product
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const {
      name, description, brand, category, price, originalPrice,
      discount, image, stock, rating, tags, featured, isActive
    } = req.body;

    const product = await Product.create({
      name, description, brand, category, price, originalPrice,
      discount, image, stock, rating, tags, featured, isActive
    });

    res.status(201).json({
      message: "Product added successfully",
      product
    });
  } catch (error) {
    res.status(400).json({
      message: error.message || "Could not add product"
    });
  }
});

// Admin: Update a product
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const allowedFields = [
      "name", "description", "brand", "category", "price",
      "originalPrice", "discount", "image", "stock",
      "rating", "tags", "featured", "isActive"
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({
      message: "Product updated successfully",
      product
    });
  } catch (error) {
    res.status(400).json({
      message: error.message || "Could not update product"
    });
  }
});

// Admin: Soft delete a product
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({ message: "Product removed successfully" });
  } catch {
    res.status(400).json({ message: "Could not remove product" });
  }
});

// Get active products
router.get("/", async (req, res) => {
  try {
    const { q, category, brand, sort = "newest", page = 1, limit = 24 } = req.query;
    const filter = { isActive: true };

    if (category) filter.category = category;
    if (brand) filter.brand = brand;
    if (q) filter.$text = { $search: q };

    const sortOptions = {
      newest: { createdAt: -1 },
      price_low: { price: 1 },
      price_high: { price: -1 },
      rating: { rating: -1 }
    };

    const safeLimit = Math.min(Math.max(Number(limit) || 24, 1), 60);
    const currentPage = Math.max(Number(page) || 1, 1);

    const [products, total] = await Promise.all([
      Product.find(filter)
        .sort(sortOptions[sort] || sortOptions.newest)
        .skip((currentPage - 1) * safeLimit)
        .limit(safeLimit),
      Product.countDocuments(filter)
    ]);

    res.json({
      products,
      total,
      page: currentPage,
      pages: Math.ceil(total / safeLimit)
    });
  } catch {
    res.status(500).json({ message: "Could not load products" });
  }
});

// Get categories
router.get("/categories", async (_req, res) => {
  try {
    const categories = await Product.distinct("category", { isActive: true });
    res.json(categories);
  } catch {
    res.status(500).json({ message: "Could not load categories" });
  }
});

// Get one active product
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      isActive: true
    });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(product);
  } catch {
    res.status(400).json({ message: "Invalid product ID" });
  }
});

export default router;
