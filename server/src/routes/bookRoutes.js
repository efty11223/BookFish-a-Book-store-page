import { Router } from "express";
import Book from "../models/Book.js";

const router = Router();

async function listBooks(req, res, next) {
  try {
    const { category, q, sort } = req.query;
    const filter = {};

    if (category && category !== "All") {
      filter.category = category;
    }

    if (q) {
      const searchText = String(q).trim().slice(0, 100);
      // Escape regex characters so a search like "C++" is treated as plain
      // text, not as a regex pattern.
      const safeSearchText = searchText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { title: { $regex: safeSearchText, $options: "i" } },
        { author: { $regex: safeSearchText, $options: "i" } },
      ];
    }

    let sortBy = { bestsellerRank: 1, title: 1 };
    if (sort === "price-low") sortBy = { price: 1 };
    else if (sort === "price-high") sortBy = { price: -1 };
    else if (sort === "rating") sortBy = { rating: -1 };
    else if (sort === "newest") sortBy = { publishedYear: -1, createdAt: -1 };

    const books = await Book.find(filter).sort(sortBy);
    res.json({ books });
  } catch (error) {
    next(error);
  }
}

router.get("/", listBooks);
router.get("/search", listBooks);

router.get("/:id", async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: "Book not found." });
    }
    res.json({ book });
  } catch (error) {
    next(error);
  }
});

export default router;
