import { Router } from "express";
import Book from "../models/Book.js";
import Order from "../models/Order.js";
import User from "../models/User.js";

const router = Router();

router.post("/", async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || user.cart.length === 0) {
      return res.status(400).json({ message: "Your bag is empty." });
    }

    // First check the stock for every book in the bag. If one book is not
    // available, we stop here and do not change any stock.
    const books = [];
    for (const entry of user.cart) {
      const book = await Book.findById(entry.book);
      if (!book || book.stock < entry.quantity) {
        return res.status(409).json({
          message:
            "A book in your bag is no longer available in that quantity.",
        });
      }
      books.push(book);
    }

    // All books are available, so now reduce the stock and build the order.
    const items = [];
    let subtotal = 0;
    for (let i = 0; i < user.cart.length; i++) {
      const book = books[i];
      const quantity = user.cart[i].quantity;
      book.stock -= quantity;
      await book.save();

      items.push({
        book: book.id,
        quantity,
        priceAtPurchase: book.price,
      });
      subtotal += book.price * quantity;
    }
    subtotal = Number(subtotal.toFixed(2));

    const order = await Order.create({
      user: user.id,
      items,
      subtotal,
      total: subtotal,
    });

    user.cart = [];
    await user.save();

    res.status(201).json({ order });
  } catch (error) {
    next(error);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user.id }).populate(
      "items.book",
      "title author coverImage",
    );
    res.json({ orders });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user.id,
    }).populate("items.book", "title author coverImage");

    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }
    res.json({ order });
  } catch (error) {
    next(error);
  }
});

export default router;
