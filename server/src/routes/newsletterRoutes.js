import { Router } from "express";
import NewsletterSubscriber from "../models/NewsletterSubscriber.js";

const router = Router();

router.post("/", async (req, res, next) => {
  try {
    const email =
      typeof req.body.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res
        .status(400)
        .json({ message: "Enter a valid email address." });
    }

    const existing = await NewsletterSubscriber.findOne({ email });
    if (existing) {
      return res
        .status(409)
        .json({ message: "You’re already on the list." });
    }

    await NewsletterSubscriber.create({ email });
    res.status(201).json({ message: "You’re on the list. See you Sunday." });
  } catch (error) {
    next(error);
  }
});

export default router;
