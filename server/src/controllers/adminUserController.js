import mongoose from "mongoose";
import User from "../models/User.js";

export async function listUsers(_req, res) {
  const users = await User.find()
    .select("name email role createdAt")
    .sort({ createdAt: -1 });
  res.json({ users });
}

export async function updateUserRole(req, res) {
  const { role } = req.body;
  if (!["user", "admin"].includes(role))
    return res.status(400).json({ message: "Role must be user or admin." });

  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(400).json({ message: "Invalid user ID." });

  if (req.params.id === req.user.id && role !== "admin")
    return res
      .status(400)
      .json({ message: "You cannot remove your own admin role." });

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role },
    { new: true, runValidators: true },
  ).select("name email role createdAt");

  if (!user) return res.status(404).json({ message: "User not found." });
  res.json({ user });
}
