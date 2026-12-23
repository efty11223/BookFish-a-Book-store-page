import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  path: "/",
});

export function issueAuthCookie(res, user, remember = false) {
  const expiresIn = process.env.JWT_EXPIRES_IN || "7d";
  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
    expiresIn: remember ? "30d" : expiresIn,
  });
  const maxAge = remember ? 30 * 24 * 60 * 60 * 1000 : undefined;
  res.cookie("folio_token", token, {
    ...cookieOptions(),
    ...(maxAge ? { maxAge } : {}),
  });
}

export async function requireAuth(req, res, next) {
  try {
    const token = req.cookies.folio_token;
    if (!token)
      return res.status(401).json({ message: "Please log in to continue." });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id).select("-password");
    if (!user)
      return res
        .status(401)
        .json({ message: "Your session is no longer valid." });
    req.user = user;
    next();
  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({ message: "Please log in to continue." });
    }
    next(error);
  }
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== "admin")
    return res.status(403).json({ message: "Admin access required." });
  next();
}
