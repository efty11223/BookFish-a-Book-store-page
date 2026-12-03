import NewsletterSubscriber from "../models/NewsletterSubscriber.js";

export async function subscribe(req, res) {
  const email =
    typeof req.body.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: "Enter a valid email address." });
  }
  try {
    await NewsletterSubscriber.create({ email });
  } catch (error) {
    if (error.code === 11000)
      return res.status(409).json({ message: "You’re already on the list." });
    throw error;
  }
  res.status(201).json({ message: "You’re on the list. See you Sunday." });
}
