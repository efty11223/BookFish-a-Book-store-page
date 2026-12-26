import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import User from "./models/User.js";
import { protect } from "./middleware/auth.js";
import authRoutes from "./routes/authRoutes.js";
import bookRoutes from "./routes/bookRoutes.js";
import newsletterRoutes from "./routes/newsletterRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

const app = express();
const port = process.env.PORT || 5000;
const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";

// credentials: true lets the browser send our login cookie to the API.
app.use(cors({ origin: clientUrl, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/newsletter", newsletterRoutes);
app.use("/api/cart", protect, cartRoutes);
app.use("/api/orders", protect, orderRoutes);
app.use("/api/admin", adminRoutes);

// If no route above matched, send a 404.
app.use((req, res) => {
  res
    .status(404)
    .json({ message: `Route not found: ${req.method} ${req.path}` });
});

// Routes send errors here with next(error).
app.use((error, req, res, next) => {
  console.error(error);
  if (error.code === 11000) {
    return res
      .status(409)
      .json({ message: "That email or ISBN is already in use." });
  }
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ message: error.message });
  }
  res
    .status(error.status || 500)
    .json({ message: error.message || "An unexpected server error occurred." });
});

async function startServer() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is required");
    }
    await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${mongoose.connection.host}`);

    // If ADMIN_EMAIL is set, make that account an admin. This is how we
    // create the first admin. Clear it from .env after using it.
    if (process.env.ADMIN_EMAIL) {
      const email = process.env.ADMIN_EMAIL.toLowerCase().trim();
      await User.updateOne({ email }, { $set: { role: "admin" } });
    }

    app.listen(port, () => {
      console.log(`Folio API listening on port ${port}`);
    });
  } catch (error) {
    console.error("Could not start Folio API:", error);
    process.exitCode = 1;
  }
}

startServer();
