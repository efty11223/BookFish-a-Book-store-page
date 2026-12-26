import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Search } from "lucide-react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api.js";
import BookCard, { BookCardSkeleton } from "../components/BookCard.jsx";
import BookCover from "../components/BookCover.jsx";

const categories = [
  "All",
  "Fiction",
  "Science Fiction",
  "Fantasy",
  "Classics",
  "Nonfiction",
  "Myth & Legend",
];
const sortOptions = [
  ["newest", "Newest"],
  ["price-low", "Price: low to high"],
  ["price-high", "Price: high to low"],
  ["rating", "Highest rated"],
];
const issueDate = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "long",
  day: "numeric",
}).format(new Date());

export default function Home() {
  const [books, setBooks] = useState([]);
  const [booksLoading, setBooksLoading] = useState(false);
  const [booksError, setBooksError] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("newest");
  const [query, setQuery] = useState("");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [newsletter, setNewsletter] = useState({
    loading: false,
    message: "",
    error: "",
  });

  // The server does the filtering, searching and sorting. We just send
  // the category, search text and sort choice as query parameters.
  async function loadBooks() {
    try {
      setBooksLoading(true);
      setBooksError("");
      const params = new URLSearchParams();
      if (category) params.set("category", category);
      if (query.trim()) params.set("q", query.trim());
      if (sort) params.set("sort", sort);
      const data = await apiRequest(`/books?${params.toString()}`);
      setBooks(data.books);
    } catch (error) {
      setBooksError(error.message);
    } finally {
      setBooksLoading(false);
    }
  }

  // Wait a little after typing before searching, so we do not send a
  // request for every single letter.
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      loadBooks();
    }, 250);
    return () => clearTimeout(timeoutId);
    // loadBooks uses the three values below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, query, sort]);

  const visibleBooks = books;

  const feature =
    books.find((book) => book.featured) ||
    books.find((book) => book.title === "The Midnight Library");
  const monthBook =
    books.find((book) => book.bookOfTheMonth) ||
    books.find((book) => book.title === "Piranesi");
  const chart = useMemo(
    () => [...books].sort((a, b) => a.bestsellerRank - b.bestsellerRank),
    [books],
  );

  const submitNewsletter = async (event) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailError("That email address needs another look.");
      return;
    }
    setEmailError("");
    try {
      setNewsletter({ loading: true, message: "", error: "" });
      const data = await apiRequest("/newsletter", {
        method: "POST",
        body: JSON.stringify({ email: email.trim() }),
      });
      setNewsletter({ loading: false, message: data.message, error: "" });
    } catch (error) {
      setNewsletter({ loading: false, message: "", error: error.message });
    }
  };

  const clearSearch = () => {
    setQuery("");
    setCategory("All");
  };

  return (
    <main>
      <div className="mx-auto max-w-[1200px] px-4 md:px-6">
        <div className=" text-center  font-semibold  border-y-[3px] border-double border-line py-2 font-sans text-[10px] uppercase tracking-magazine text-ink/60 ">
          <span className="md:text-center"> {issueDate}</span>
        </div>

        <section
          id="cover-story"
          className="grid items-center gap-8 border-b border-line py-8 md:grid-cols-[0.88fr_1.12fr] md:gap-14 md:py-12"
        >
          <div className="order-1 flex min-h-[360px] items-center justify-center bg-surface p-7 sm:min-h-[450px] md:order-1 md:min-h-[520px]">
            {feature ? (
              <BookCover
                src={feature.coverImage}
                alt={`Cover of ${feature.title}`}
                className="max-h-[470px] w-auto max-w-full object-contain"
              />
            ) : (
              <div
                className="book-skeleton h-full min-h-[300px] w-full"
                aria-label="Loading cover story"
              />
            )}
          </div>
          <div className="order-2 py-2 md:py-8">
            <p className="font-sans text-[11px] font-semibold uppercase tracking-magazine text-ink/55">
              This week’s cover story
            </p>
            <h1 className="mt-4 max-w-xl font-serif text-4xl font-semibold leading-[1.02] tracking-tight md:text-6xl">
              {feature?.title || "A life between the lines."}
            </h1>
            <p className="mt-3 font-serif text-xl text-ink/65">
              {feature
                ? `A novel by ${feature.author}`
                : "The Folio booksellers’ pick of the week"}
            </p>
            <p className="mt-6 max-w-xl text-[15px] leading-[1.7] text-ink/80">
              {feature?.description ||
                "What if you could visit every version of the life you might have lived? A tender, time-bending novel makes room for the answer."}
            </p>
            <blockquote className="mt-6 max-w-lg border-l-2 border-forest pl-4 font-serif text-lg italic leading-relaxed text-ink/80">
              “The kind of book you press into a friend’s hands, then wait
              patiently for them to finish.”
              <cite className="mt-2 block font-sans text-[11px] not-italic text-ink/55">
                — Nora, bookseller
              </cite>
            </blockquote>
            {feature && (
              <Link
                to={`/books/${feature._id}`}
                className="mt-6 inline-flex items-center gap-2 font-sans text-sm font-semibold text-forest hover:underline"
              >
                Read the cover story <ArrowRight size={15} />
              </Link>
            )}
            <a
              href="#the-shelf"
              className="mt-10 flex w-fit items-center gap-2 font-sans text-xs text-ink/55 hover:text-forest"
            >
              <ArrowDown size={14} /> Turn the page
            </a>
          </div>
        </section>

        <section id="the-shelf" className="scroll-mt-24 py-10 md:py-14">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div className="min-w-[220px] flex-1">
              <p className="mb-3 font-sans text-[11px] font-semibold uppercase tracking-magazine text-ink/55">
                The booksellers’ edit
              </p>
              <h2 className="section-title">The Shelf</h2>
              <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-ink/65">
                Twelve books we keep returning to, handpicked for long
                afternoons and the walk home.
              </p>
            </div>
            <div className="flex w-full flex-col gap-3 md:w-auto md:flex-row">
              <label className="flex min-w-0 items-center gap-2 rounded-full border border-line bg-paper px-4 py-2.5 focus-within:border-forest focus-within:ring-1 focus-within:ring-forest md:min-w-[260px]">
                <Search size={16} className="shrink-0 text-ink/50" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search by title or author…"
                  aria-label="Search books"
                  className="w-full bg-transparent text-sm outline-none placeholder:text-ink/45"
                />
              </label>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                aria-label="Sort books"
                className="rounded-full border border-line bg-paper px-4 py-2.5 text-sm text-ink outline-none focus:border-forest focus:ring-1 focus:ring-forest"
              >
                {sortOptions.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {categories.map((name) => (
              <button
                key={name}
                onClick={() => setCategory(name)}
                aria-pressed={category === name}
                className={`rounded-full border px-4 py-2 text-xs font-medium transition-colors ${category === name ? "border-forestBase bg-forestBase text-white dark:border-forest dark:bg-forest dark:text-[#121110]" : "border-line text-ink/70 hover:border-forest hover:text-forest"}`}
              >
                {name}
              </button>
            ))}
          </div>
          <div className="mt-7 grid grid-cols-1 gap-x-6 gap-y-7 md:grid-cols-2 lg:grid-cols-4">
            {booksLoading && !books.length
              ? Array.from({ length: 8 }, (_, index) => (
                  <BookCardSkeleton key={index} />
                ))
              : visibleBooks.map((book) => (
                  <BookCard key={book._id} book={book} />
                ))}
          </div>
          {booksError && !books.length && (
            <div className="py-10 text-center">
              <p role="alert" className="text-sm text-red-700">
                {booksError}
              </p>
              <button
                onClick={loadBooks}
                className="btn-secondary mt-4"
              >
                Try again
              </button>
            </div>
          )}
          {!booksLoading && !booksError && !visibleBooks.length && (
            <div className="py-12 text-center">
              <p className="font-serif text-xl">
                {query
                  ? `No books found for “${query}”.`
                  : "No books found on this shelf."}
              </p>
              <button
                onClick={clearSearch}
                className="mt-4 text-sm font-semibold text-forest underline underline-offset-4"
              >
                Clear search
              </button>
            </div>
          )}
        </section>

        {monthBook && (
          <section
            id="book-of-the-month"
            className="scroll-mt-24 border-y border-line py-10 md:py-14"
          >
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="inline-flex rounded-full bg-clay px-3 py-1 font-sans text-[10px] font-semibold uppercase tracking-magazine text-white">
                  Book of the Month
                </span>
                <h2 className="section-title mt-4">A room of one’s own</h2>
              </div>
              <span className="font-sans text-xs text-ink/50">
                The monthly reading room &nbsp; / &nbsp; No. 04
              </span>
            </div>
            <div className="grid overflow-hidden border border-line md:grid-cols-2">
              <div className="flex min-h-[380px] items-center justify-center bg-surface p-7 md:min-h-[520px] md:p-12">
                <BookCover
                  src={monthBook.coverImage}
                  alt={`Cover of ${monthBook.title}`}
                  className="max-h-[460px] w-auto max-w-full object-contain"
                />
              </div>
              <div className="flex flex-col justify-center bg-paper p-6 md:p-12">
                <p className="font-sans text-[11px] font-semibold uppercase tracking-magazine text-ink/55">
                  {monthBook.author} &nbsp; · &nbsp; The monthly selection
                </p>
                <h3 className="mt-3 font-serif text-4xl font-semibold md:text-5xl">
                  {monthBook.title}
                </h3>
                <blockquote className="my-7 border-l-2 border-forest pl-5 font-serif text-2xl italic leading-snug text-ink">
                  “The beauty of the House is immeasurable; its Kindness
                  infinite.”
                </blockquote>
                <p className="first-letter:float-left first-letter:mr-2 first-letter:font-bold first-letter:font-serif first-letter:text-6xl first-letter:leading-[0.8] text-[15px] leading-[1.7] text-ink/75">
                  {monthBook.description}
                </p>
                <Link
                  to={`/books/${monthBook._id}`}
                  className="mt-7 inline-flex w-fit items-center gap-2 font-sans text-sm font-semibold text-forest hover:underline"
                >
                  Step inside <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>
          </section>
        )}

        <section className="grid border-b border-line py-10 lg:grid-cols-[0.46fr_0.54fr] lg:gap-10 lg:py-14 mb-10">
          <div id="the-chart" className="scroll-mt-24">
            <p className="mb-2 font-sans text-[11px] font-bold uppercase tracking-magazine text-ink/55">
              Section 03
            </p>
            <h2 className="font-serif text-[30px] font-bold leading-none">
              The Chart
            </h2>
            <p className="mt-2 text-[15px] text-ink/65">
              Leaving the shop fastest this week.
            </p>
            <div className="mt-5 pr-0 lg:pr-6 ">
              {chart.slice(0, 5).map((book, index) => {
                const movement =
                  index === 0
                    ? "▲ 2"
                    : index === 1
                      ? "—"
                      : index === 2
                        ? "▲ 1"
                        : index === 3
                          ? "▼ 1"
                          : "NEW";
                return (
                  <Link
                    key={book._id}
                    to={`/books/${book._id}`}
                    className="grid grid-cols-[52px_46px_minmax(0,1fr)_auto] items-center gap-3 border-b border-line py-3 last:border-b-0 hover:text-forest sm:grid-cols-[62px_50px_minmax(0,1fr)_auto]"
                  >
                    <span className="font-serif text-[27px] leading-none text-forest sm:text-[30px]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <BookCover
                      src={book.coverImage}
                      alt=""
                      className="h-[58px] w-[42px] object-cover"
                    />
                    <span className="min-w-0">
                      <span className="block truncate font-serif text-[16px] font-bold leading-tight sm:text-[17px]">
                        {book.title}
                      </span>
                      <span className="mt-1 block truncate font-semibold text-[12px] text-ink/60">
                        {book.author} ·{" "}
                        <span className="font-medium text-forest">
                          ${Number(book.price).toFixed(2)}
                        </span>
                      </span>
                    </span>
                    <span
                      className={`font-sans text-[13px] font-bold ${movement === "—" ? "text-ink/50" : "text-forest"}`}
                    >
                      {movement}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>

          <div id="columns" className="mt-12 scroll-mt-24 lg:mt-0">
            <p className="mb-2 font-sans text-[11px] font-bold uppercase tracking-magazine text-ink/55">
              Section 04 · Columns
            </p>
            <h2 className="font-serif text-[30px] font-bold leading-none">
              Notes from the counter
            </h2>
            <div className="mt-5 space-y-4">
              {[
                [
                  "On re-reading.",
                  "A customer returned this week for her third copy of ",
                  "Pride and Prejudice",
                  " — the first two were lent out and, as she put it, “promoted to permanent ownership elsewhere.” We keep a small stack by the till for exactly this emergency.",
                ],
                [
                  "On long books.",
                  "The ",
                  "Name of the Wind",
                  " looks like a commitment and reads like a conversation. If a book’s first chapter sounds like a person talking, its length stops mattering by page twenty.",
                ],
                [
                  "On gifts.",
                  "When in doubt, we recommend ",
                  "A Gentleman in Moscow",
                  ". It has never once come back with a complaint — only with requests for “something else just like it.”",
                ],
              ].map(([label, before, title, after]) => (
                <article
                  key={label}
                  className="text-[15px] leading-[1.58] text-ink/85"
                >
                  <p>
                    <span className="font-serif text-[17px] font-bold">
                      {label}
                    </span>{" "}
                    {before}
                    <cite className="font-serif italic">{title}</cite>
                    {after}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="newsletter"
          className="scroll-mt-24 mx-auto mb-4 max-w-[900px] border-2 border-line px-5 py-8 md:px-10 md:py-10"
        >
          <div className="text-center">
            <p className="font-sans text-[11px] font-semibold uppercase tracking-magazine text-ink/55">
              A letter for your Sunday
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold">
              The Sunday Margin
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-[15px] leading-relaxed text-ink/65">
              One considered note from our booksellers: a passage worth
              underlining, a new favorite, and a little space to read.
            </p>
          </div>
          <form
            onSubmit={submitNewsletter}
            className="mx-auto mt-6 flex max-w-2xl flex-col gap-3 md:flex-row md:items-end"
          >
            <label className="flex-1 text-left text-xs font-medium text-ink/65">
              <span className="mb-1 block">Email address</span>
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Your email address"
                className="form-input"
              />
            </label>
            <button
              disabled={newsletter.loading}
              className="rounded-full bg-teal-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-700 disabled:opacity-60"
            >
              {newsletter.loading ? "Joining…" : "Count me in"}
            </button>
          </form>
          {(emailError || newsletter.error || newsletter.message) && (
            <p
              role={emailError || newsletter.error ? "alert" : "status"}
              className={`mt-4 text-center text-sm ${emailError || newsletter.error ? "text-red-700" : "text-forest"}`}
            >
              {emailError || newsletter.error || newsletter.message}
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
