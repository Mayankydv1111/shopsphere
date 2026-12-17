import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
name: { type: String, required: true },
  description: String,
  brand: String,
  category: { type: String, required: true, index: true },
  price: { type: Number, required: true, min: 0 },
  originalPrice: { type: Number, min: 0 },
  discount: { type: Number, default: 0 },
  image: String,
  stock: { type: Number, default: 0 },
  rating: { type: Number, default: 4 },
  numReviews: { type: Number, default: 0 },
  tags: [String],
  featured: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

productSchema.index({ name: "text", description: "text", brand: "text" });
export default mongoose.model("Product", productSchema);
