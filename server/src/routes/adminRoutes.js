import { Router } from "express";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import User from "../models/User.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

// Every admin route needs a logged-in admin user.
router.use(protect, adminOnly);

router.get("/orders", async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .populate("items.book", "title");
    res.json({ orders });
  } catch (error) {
    next(error);
  }
});

router.put("/orders/:id", async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!["pending", "paid", "cancelled"].includes(status)) {
      return res
        .status(400)
        .json({ message: "Status must be pending, paid, or cancelled." });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }

    order.status = status;
    await order.save();
    res.json({ order });
  } catch (error) {
    next(error);
  }
});

router.get("/users", async (req, res, next) => {
  try {
    const users = await User.find()
      .select("name email role createdAt")
      .sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    next(error);
  }
});

router.patch("/users/:id/role", async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!["user", "admin"].includes(role)) {
      return res
        .status(400)
        .json({ message: "Role must be user or admin." });
    }
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid user ID." });
    }
    if (req.params.id === req.user.id && role !== "admin") {
      return res
        .status(400)
        .json({ message: "You cannot remove your own admin role." });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    user.role = role;
    await user.save();

    res.json({
      user: {
        _id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
