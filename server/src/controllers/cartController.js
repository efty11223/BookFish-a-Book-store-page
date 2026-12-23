import Book from "../models/Book.js";
import User from "../models/User.js";

async function populatedCart(userId) {
  const user = await User.findById(userId).populate("cart.book");
  const cart = user?.cart ?? [];
  return cart
    .filter((item) => item.book)
    .map((item) => ({
      book: item.book,
      quantity: item.quantity,
    }));
}

export async function getCart(req, res) {
  res.json({ items: await populatedCart(req.user.id) });
}

export async function addToCart(req, res) {
  const { bookId } = req.body;
  const quantity = Number(req.body.quantity);
  if (!bookId || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
    return res
      .status(400)
      .json({ message: "Choose a valid book and quantity (1–99)." });
  }
  const book = await Book.findById(bookId);
  if (!book) return res.status(404).json({ message: "Book not found." });
  if (book.stock < quantity)
    return res
      .status(409)
      .json({ message: "There isn’t enough stock for that quantity." });
  const user = await User.findById(req.user.id);
  const item = user.cart.find((entry) => entry.book.toString() === bookId);
  if (item) {
    if (item.quantity + quantity > book.stock)
      return res
        .status(409)
        .json({ message: "There isn’t enough stock for that quantity." });
    item.quantity += quantity;
  } else {
    user.cart.push({ book: bookId, quantity });
  }
  await user.save();
  res.json({ items: await populatedCart(user.id) });
}

export async function updateCartItem(req, res) {
  const quantity = Number(req.body.quantity);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
    return res
      .status(400)
      .json({ message: "Quantity must be between 1 and 99." });
  }
  const book = await Book.findById(req.params.bookId);
  if (!book) return res.status(404).json({ message: "Book not found." });
  if (quantity > book.stock)
    return res
      .status(409)
      .json({ message: "There isn’t enough stock for that quantity." });
  const user = await User.findOneAndUpdate(
    { _id: req.user.id, "cart.book": book.id },
    { $set: { "cart.$.quantity": quantity } },
    { new: true },
  );
  if (!user)
    return res.status(404).json({ message: "That book is not in your bag." });
  res.json({ items: await populatedCart(user.id) });
}

export async function removeCartItem(req, res) {
  const user = await User.findByIdAndUpdate(
    req.user.id,
    { $pull: { cart: { book: req.params.bookId } } },
    { new: true },
  );
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
  res.json({ items: await populatedCart(user.id) });
}
