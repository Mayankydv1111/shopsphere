import mongoose from "mongoose";

const interactionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  sessionId: { type: String, default: "anonymous" },
  product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  category: String,
  type: { type: String, enum: ["view", "cart", "wishlist", "purchase"], default: "view" }
}, { timestamps: true });

export default mongoose.model("Interaction", interactionSchema);
