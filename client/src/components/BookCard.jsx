import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ShoppingBag, Star } from "lucide-react";
import { addCartItem, addGuestItem } from "../features/cartSlice.js";
import { showToast } from "../features/uiSlice.js";
import BookCover from "./BookCover.jsx";

export default function BookCard({ book }) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);

  const addToBag = async () => {
    try {
      if (user)
        await dispatch(addCartItem({ bookId: book._id, quantity: 1 })).unwrap();
      else dispatch(addGuestItem({ book, quantity: 1 }));
      dispatch(showToast("Added to bag"));
    } catch (error) {
      dispatch(
        showToast({
          message: error.message || "Could not add this book to your bag.",
          type: "error",
        }),
      );
    }
  };

  return (
    <article className="group grid grid-cols-[96px_1fr] gap-4 border-b border-line pb-5 transition-all duration-200 md:block md:rounded-lg md:border-0 md:p-2 md:hover:-translate-y-0.5 md:hover:shadow-md">
      <Link to={`/books/${book._id}`} className="block min-w-0">
        <div className="relative aspect-[3/4] overflow-hidden bg-surface md:aspect-[3/4.15]">
          <BookCover
            src={book.coverImage}
            alt={`Cover of ${book.title}`}
            className="h-full w-full object-cover"
          />
        </div>
      </Link>
      <div className="flex min-w-0 flex-col md:pt-3">
        <Link
          to={`/books/${book._id}`}
          className="font-serif text-lg font-semibold leading-tight hover:text-forest"
        >
          {book.title}
        </Link>
        <p className="mt-1 text-sm text-ink/65">{book.author}</p>
        <div className="mt-2 flex items-center gap-1 text-xs text-ink/70">
          <Star size={13} className="fill-forest text-forest" />
          <span>{Number(book.rating).toFixed(1)}</span>
          <span className="ml-1 text-ink/50">· {book.category}</span>
        </div>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3 md:mt-0">
          <span className="font-sans text-[15px] font-bold text-forest">
            ${Number(book.price).toFixed(2)}
          </span>
          <button
            onClick={addToBag}
            disabled={!book.stock}
            className="btn-primary px-4 py-2 text-xs opacity-100 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
            aria-label={`Add ${book.title} to bag`}
          >
            <ShoppingBag size={14} /> Add to Bag
          </button>
        </div>
      </div>
    </article>
  );
}

export function BookCardSkeleton() {
  return (
    <article className="grid grid-cols-[96px_1fr] gap-4 border-b border-line pb-5 md:block md:border-0 md:p-2">
      <div className="book-skeleton aspect-[3/4] md:aspect-[3/4.15]" />
      <div className="space-y-3 pt-1 md:pt-4">
        <div className="book-skeleton h-5 w-4/5 rounded-sm" />
        <div className="book-skeleton h-4 w-3/5 rounded-sm" />
        <div className="book-skeleton h-4 w-2/5 rounded-sm" />
        <div className="book-skeleton h-8 w-1/2 rounded-full" />
      </div>
    </article>
  );
}
