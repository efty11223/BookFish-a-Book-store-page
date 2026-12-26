import { Router } from "express";
import Book from "../models/Book.js";
import User from "../models/User.js";

const router = Router();

// The cart only stores book ids, so populate fills in the full book data
// before we send the cart to the frontend.
async function getCartItems(userId) {
  const user = await User.findById(userId).populate("cart.book");
  if (!user) return [];

  const items = [];
  for (const item of user.cart) {
    if (item.book) {
      items.push({ book: item.book, quantity: item.quantity });
    }
  }
  return items;
}

router.get("/", async (req, res, next) => {
  try {
    res.json({ items: await getCartItems(req.user.id) });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { bookId } = req.body;
    const quantity = Number(req.body.quantity);

    if (!bookId || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return res
        .status(400)
        .json({ message: "Choose a valid book and quantity (1–99)." });
    }

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: "Book not found." });
    }
    if (book.stock < quantity) {
      return res
        .status(409)
        .json({ message: "There isn’t enough stock for that quantity." });
    }

    const user = await User.findById(req.user.id);
    const item = user.cart.find((entry) => entry.book.toString() === bookId);

    if (item) {
      if (item.quantity + quantity > book.stock) {
        return res
          .status(409)
          .json({ message: "There isn’t enough stock for that quantity." });
      }
      item.quantity += quantity;
    } else {
      user.cart.push({ book: bookId, quantity });
    }

    await user.save();
    res.json({ items: await getCartItems(user.id) });
  } catch (error) {
    next(error);
  }
});

router.put("/:bookId", async (req, res, next) => {
  try {
    const quantity = Number(req.body.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return res
        .status(400)
        .json({ message: "Quantity must be between 1 and 99." });
    }

    const book = await Book.findById(req.params.bookId);
    if (!book) {
      return res.status(404).json({ message: "Book not found." });
    }
    if (quantity > book.stock) {
      return res
        .status(409)
        .json({ message: "There isn’t enough stock for that quantity." });
    }

    const user = await User.findById(req.user.id);
    const item = user.cart.find(
      (entry) => entry.book.toString() === req.params.bookId,
    );
    if (!item) {
      return res.status(404).json({ message: "That book is not in your bag." });
    }

    item.quantity = quantity;
    await user.save();
    res.json({ items: await getCartItems(user.id) });
  } catch (error) {
    next(error);
  }
});

router.delete("/:bookId", async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.cart = user.cart.filter(
      (entry) => entry.book.toString() !== req.params.bookId,
    );
    await user.save();
    res.json({ items: await getCartItems(user.id) });
  } catch (error) {
    next(error);
  }
});

export default router;
