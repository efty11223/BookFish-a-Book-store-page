import Book from "../models/Book.js";
import Order from "../models/Order.js";
import User from "../models/User.js";

export async function createOrder(req, res) {
  const user = await User.findById(req.user.id);
  if (!user?.cart.length)
    return res.status(400).json({ message: "Your bag is empty." });
  const items = [];
  let order;
  try {
    for (const entry of user.cart) {
      const book = await Book.findOneAndUpdate(
        { _id: entry.book, stock: { $gte: entry.quantity } },
        { $inc: { stock: -entry.quantity } },
        { new: true },
      );
      if (!book) {
        const error = new Error(
          "A book in your bag is no longer available in that quantity.",
        );
        error.status = 409;
        throw error;
      }
      items.push({
        book: book.id,
        quantity: entry.quantity,
        priceAtPurchase: book.price,
      });
    }
    const subtotal = Number(
      items.reduce(
        (sum, item) => sum + item.quantity * item.priceAtPurchase,
        0,
      ).toFixed(2),
    );
    order = await Order.create({
      user: user.id,
      items,
      subtotal,
      total: subtotal,
    });
    user.cart = [];
    await user.save();
    return res.status(201).json({ order });
  } catch (error) {
    if (order) await Order.deleteOne({ _id: order.id });
    await Promise.all(
      items.map(({ book, quantity }) =>
        Book.updateOne({ _id: book }, { $inc: { stock: quantity } }),
      ),
    );
    throw error;
  }
}

export async function listOrders(req, res) {
  const orders = await Order.find({ user: req.user.id }).populate(
    "items.book",
    "title author coverImage",
  );
  res.json({ orders });
}

export async function getOrder(req, res) {
  const order = await Order.findOne({
    _id: req.params.id,
    user: req.user.id,
  }).populate("items.book", "title author coverImage");
  if (!order) return res.status(404).json({ message: "Order not found." });
  res.json({ order });
}

export async function listAllOrders(_req, res) {
  const orders = await Order.find()
    .populate("user", "name email")
    .populate("items.book", "title");
  res.json({ orders });
}

export async function updateOrderStatus(req, res) {
  const { status } = req.body;
  if (!["pending", "paid", "cancelled"].includes(status)) {
    return res
      .status(400)
      .json({ message: "Status must be pending, paid, or cancelled." });
  }
  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true, runValidators: true },
  );
  if (!order) return res.status(404).json({ message: "Order not found." });
  res.json({ order });
}
