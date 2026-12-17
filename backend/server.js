import orderRoutes from "./routes/orders.js";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import connectDB from "./config/database.js";
import authRoutes from "./routes/auth.js";
import productRoutes from "./routes/products.js";
import interactionRoutes from "./routes/interactions.js";
import recommendationRoutes from "./routes/recommendations.js";
import paymentRoutes from "./routes/payments.js";

dotenv.config();
const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use("/api/payments/webhook", express.raw({ type: "application/json" }));
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));

app.get("/", (_req, res) => res.json({ name: "ShopSphere API", status: "running" }));
app.get("/api/health", (_req, res) => res.json({ status: "OK" }));
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/interactions", interactionRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/recommendations", recommendationRoutes);
app.use("/api/payments", paymentRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

const port = process.env.PORT || 5000;
connectDB().then(() => app.listen(port, () => console.log(`ShopSphere API on ${port}`)))
  .catch(error => { console.error(error.message); process.exit(1); });
