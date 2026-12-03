import mongoose from "mongoose";

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    isbn: { type: String, required: true, unique: true },
    coverImage: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, min: 0 },
    category: { type: String, required: true, trim: true },
    rating: { type: Number, min: 0, max: 5, default: 0 },
    ratingCount: { type: Number, min: 0, default: 0 },
    pages: { type: Number, min: 1, default: 240 },
    publisher: { type: String, default: "Folio Editions" },
    publishedYear: { type: Number, min: 1 },
    description: { type: String, required: true },
    stock: { type: Number, min: 0, default: 20 },
    featured: { type: Boolean, default: false },
    bookOfTheMonth: { type: Boolean, default: false },
    bestsellerRank: { type: Number, min: 1 },
  },
  { timestamps: true },
);

bookSchema.index({ title: "text", author: "text" });

export default mongoose.model("Book", bookSchema);
