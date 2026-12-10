import Book from "../models/Book.js";

export async function listBooks(req, res) {
  const { category, q, sort } = req.query;
  const filter = {};
  if (category && category !== "All") filter.category = category;

  if (q) {
    const searchText = String(q).trim().slice(0, 100);
    const safeSearchText = searchText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { title: { $regex: safeSearchText, $options: "i" } },
      { author: { $regex: safeSearchText, $options: "i" } },
    ];

    //This is kind of the same as, it's just adding the $or operator to the filter object:

    //   const filter = {
    //     ...filter,
    //    $or: [
    //          { title: { $regex: safeSearchText, $options: "i" } },
    //          { author: { $regex: safeSearchText, $options: "i" } },
    //         ],
    //      };
  }

  const sortOptions = {
    "price-low": { price: 1 },
    "price-high": { price: -1 },
    rating: { rating: -1 },
    newest: { publishedYear: -1, createdAt: -1 },
  };
  const defaultSort = { bestsellerRank: 1, title: 1 };
  const books = await Book.find(filter).sort(sortOptions[sort] || defaultSort);
  res.json({ books });
}

export async function getBook(req, res) {
  const book = await Book.findById(req.params.id);
  if (!book) return res.status(404).json({ message: "Book not found." });
  res.json({ book });
}
