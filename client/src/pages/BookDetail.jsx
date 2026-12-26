import { useEffect, useState } from "react";
import { ArrowLeft, Minus, Plus, ShoppingBag, Star } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api.js";
import { useShop } from "../context/ShopContext.jsx";
import BookCard from "../components/BookCard.jsx";
import BookCover from "../components/BookCover.jsx";

export default function BookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToBag: addBookToBag, openBag, showToast } = useShop();
  const [book, setBook] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    async function loadBook() {
      try {
        setLoading(true);
        setError("");
        setBook(null);
        const data = await apiRequest(`/books/${id}`);
        setBook(data.book);

        // Shelf neighbors: other books from the same category.
        const relatedData = await apiRequest(
          `/books?category=${encodeURIComponent(data.book.category)}`,
        );
        setRelated(
          relatedData.books
            .filter((item) => item._id !== data.book._id)
            .slice(0, 4),
        );
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setLoading(false);
      }
    }
    loadBook();
  }, [id]);

  const addToBag = async () => {
    setActionError("");
    try {
      await addBookToBag(book, quantity);
      showToast({ message: "Added to bag", type: "success" });
      openBag();
    } catch (requestError) {
      setActionError(requestError.message);
    }
  };

  if (loading && !book)
    return (
      <p className="px-6 py-24 text-center font-serif text-2xl">
        Finding your book…
      </p>
    );
  if (error || !book)
    return (
      <div className="mx-auto max-w-3xl px-5 py-24 text-center">
        <p role="alert" className="font-serif text-2xl">
          {error || "That book could not be found."}
        </p>
        <Link to="/" className="mt-6 inline-block underline">
          Back to the shelf
        </Link>
      </div>
    );

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-8 md:px-6 md:py-12">
      <button
        onClick={() => navigate(-1)}
        className="mb-8 inline-flex items-center gap-2 text-sm text-ink/60 hover:text-forest"
      >
        <ArrowLeft size={15} /> Back
      </button>
      <div className="grid gap-10 md:grid-cols-[0.85fr_1.15fr] md:gap-20">
        <div className="flex min-h-[360px] items-center justify-center bg-surface p-7 md:min-h-[600px] md:p-12">
          <BookCover
            src={book.coverImage}
            alt={`Cover of ${book.title}`}
            className="max-h-[520px] max-w-full object-contain"
          />
        </div>
        <div className="flex flex-col justify-center py-4">
          <p className="text-[11px] font-semibold uppercase tracking-magazine text-ink/55">
            {book.category} &nbsp; · &nbsp; Folio’s shelf
          </p>
          <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight md:text-5xl">
            {book.title}
          </h1>
          <p className="mt-3 font-serif text-xl text-ink/65">
            by {book.author}
          </p>
          <div className="mt-5 flex items-center gap-2 text-sm">
            <Star size={15} className="fill-forest text-forest" />{" "}
            {Number(book.rating).toFixed(1)}{" "}
            <span className="text-ink/50">
              ({book.ratingCount.toLocaleString()} reader ratings)
            </span>
          </div>
          <p className="mt-7 font-sans text-xl font-bold text-forest">
            ${book.price.toFixed(2)}{" "}
            {book.originalPrice > book.price && (
              <span className="ml-2 text-base font-normal text-ink/45 line-through">
                ${book.originalPrice.toFixed(2)}
              </span>
            )}
          </p>
          <p className="mt-6 max-w-xl text-[15px] leading-[1.7] text-ink/75">
            {book.description}
          </p>
          <dl className="mt-8 grid grid-cols-2 gap-y-4 border-y border-line py-5 text-sm">
            <dt className="text-ink/50">Pages</dt>
            <dd>{book.pages}</dd>
            <dt className="text-ink/50">Publisher</dt>
            <dd>{book.publisher}</dd>
            <dt className="text-ink/50">Published</dt>
            <dd>{book.publishedYear}</dd>
            <dt className="text-ink/50">Availability</dt>
            <dd>
              {book.stock > 0
                ? `${book.stock} in stock`
                : "Currently unavailable"}
            </dd>
          </dl>
          <div className="mt-7 flex flex-wrap gap-3">
            <div className="flex items-center border border-line">
              <button
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                aria-label="Decrease quantity"
                className="rounded-full p-3 hover:bg-surface"
              >
                <Minus size={14} />
              </button>
              <span className="min-w-9 text-center text-sm">{quantity}</span>
              <button
                onClick={() =>
                  setQuantity((value) => Math.min(book.stock, value + 1))
                }
                disabled={quantity >= book.stock}
                aria-label="Increase quantity"
                className="rounded-full p-3 hover:bg-surface disabled:opacity-40"
              >
                <Plus size={14} />
              </button>
            </div>
            <button
              onClick={addToBag}
              disabled={!book.stock}
              className="btn-primary flex-1"
            >
              <ShoppingBag size={16} /> Add to Bag
            </button>
          </div>
          {actionError && (
            <p role="alert" className="mt-3 text-sm text-red-700">
              {actionError}
            </p>
          )}
          <p className="mt-4 text-xs text-ink/50">
            Pay on delivery / design preview. No payment is collected online.
          </p>
        </div>
      </div>
      {related.length > 0 && (
        <section className="mt-14 border-t border-line pt-8">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-magazine text-ink/55">
            A few shelf neighbors
          </p>
          <h2 className="section-title">More in {book.category}</h2>
          <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 md:gap-6">
            {related.map((item) => (
              <BookCard key={item._id} book={item} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
