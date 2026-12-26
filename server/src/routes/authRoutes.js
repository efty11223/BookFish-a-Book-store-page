import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";

const router = Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Only send the fields the frontend needs. Never send the password.
function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/",
  };
}

// Make a JWT and save it in an httpOnly cookie, so JavaScript in the
// browser cannot read the token.
function sendTokenCookie(res, user, remember = false) {
  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
    expiresIn: remember ? "30d" : "7d",
  });

  const options = cookieOptions();
  if (remember) {
    // Remember me: keep the cookie for 30 days instead of one session.
    options.maxAge = 30 * 24 * 60 * 60 * 1000;
  }
  res.cookie("folio_token", token, options);
}

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (
      typeof name !== "string" ||
      name.trim().length < 2 ||
      name.trim().length > 80
    ) {
      return res
        .status(400)
        .json({ message: "Name must be between 2 and 80 characters." });
    }
    if (typeof email !== "string" || !emailPattern.test(email)) {
      return res.status(400).json({ message: "Enter a valid email address." });
    }
    if (
      typeof password !== "string" ||
      password.length < 8 ||
      password.length > 128
    ) {
      return res
        .status(400)
        .json({ message: "Password must be between 8 and 128 characters." });
    }

    const cleanEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) {
      return res
        .status(409)
        .json({ message: "That email or ISBN is already in use." });
    }

    // Hash the password before saving. We never save the plain password.
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: cleanEmail,
      password: hashedPassword,
    });

    sendTokenCookie(res, user);
    res.status(201).json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password, remember } = req.body;

    if (
      typeof email !== "string" ||
      !emailPattern.test(email) ||
      typeof password !== "string"
    ) {
      return res
        .status(400)
        .json({ message: "Enter a valid email and password." });
    }

    // The password field has select: false, so we ask for it here.
    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res
        .status(401)
        .json({ message: "Email or password is incorrect." });
    }

    sendTokenCookie(res, user, remember === true);
    res.json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

router.post("/logout", (req, res) => {
  res.clearCookie("folio_token", cookieOptions());
  res.json({ message: "You have been logged out." });
});

// The frontend calls this when the page loads to check if we are logged in.
router.get("/me", protect, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

export default router;
