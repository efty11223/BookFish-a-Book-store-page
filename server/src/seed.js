import "dotenv/config";
import mongoose from "mongoose";
import Book from "./models/Book.js";
import { books } from "./data/books.js";

// Add the cover image link for each book. The covers come from Open Library
// using the ISBN. If a cover is missing, the frontend shows a placeholder.
const booksWithCovers = books.map((book) => ({
  ...book,
  coverImage: `https://covers.openlibrary.org/b/isbn/${book.isbn}-L.jpg?default=false`,
  featured: book.featured || false,
  bookOfTheMonth: book.bookOfTheMonth || false,
}));

try {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is required");
  }
  await mongoose.connect(process.env.MONGO_URI);
  console.log(`MongoDB connected: ${mongoose.connection.host}`);

  // Remove the old copies of these books first, so running the seed
  // again does not create duplicates.
  await Book.deleteMany({
    isbn: { $in: booksWithCovers.map((book) => book.isbn) },
  });
  await Book.insertMany(booksWithCovers);
  console.log(`Seeded ${booksWithCovers.length} Folio books.`);
} catch (error) {
  console.error("Could not seed books:", error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
