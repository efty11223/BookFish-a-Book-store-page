import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { cookieOptions, issueAuthCookie } from "../middleware/auth.js";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const publicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
});

export async function register(req, res) {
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
  const user = await User.create({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password,
  });
  issueAuthCookie(res, user);
  res.status(201).json({ user: publicUser(user) });
}

export async function login(req, res) {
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
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
    "+password",
  );
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Email or password is incorrect." });
  }
  issueAuthCookie(res, user, remember === true);
  res.json({ user: publicUser(user) });
}

export function logout(_req, res) {
  res.clearCookie("folio_token", cookieOptions());
  res.json({ message: "You have been logged out." });
}

export function me(req, res) {
  res.json({ user: publicUser(req.user) });
}
