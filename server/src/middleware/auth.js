import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Runs before routes that need a logged-in user. The token comes from the
// httpOnly cookie that the login/register routes set.
export async function protect(req, res, next) {
  try {
    const token = req.cookies.folio_token;
    if (!token) {
      return res.status(401).json({ message: "Please log in to continue." });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res
        .status(401)
        .json({ message: "Your session is no longer valid." });
    }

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

// Used after protect, on the admin routes only.
export function adminOnly(req, res, next) {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Admin access required." });
  }
  next();
}
