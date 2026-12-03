import { useDispatch, useSelector } from "react-redux";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { clearCart } from "../features/cartSlice.js";
import { closeBag } from "../features/uiSlice.js";
import { placeOrder } from "../features/ordersSlice.js";
import BookCover from "../components/BookCover.jsx";

export default function Checkout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { items } = useSelector((state) => state.cart);
  const { loading, error } = useSelector((state) => state.orders);
  const subtotal = items.reduce(
    (sum, item) => sum + item.book.price * item.quantity,
    0,
  );

  if (!items.length)
    return (
      <main className="mx-auto max-w-2xl px-4 py-24 text-center md:px-6">
        <h1 className="font-serif text-3xl font-semibold">
          Your bag is empty.
        </h1>
        <Link to="/#the-shelf" className="btn-secondary mt-6">
          Browse the shelf
        </Link>
      </main>
    );
  if (!user)
    return <Navigate to="/login" replace state={{ from: "/checkout" }} />;

  const checkout = async () => {
    const result = await dispatch(placeOrder());
    if (placeOrder.fulfilled.match(result)) {
      dispatch(clearCart());
      dispatch(closeBag());
      navigate("/orders?placed=1");
    }
  };

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-10 md:px-6 md:py-14">
      <p className="text-[11px] font-semibold uppercase tracking-magazine text-ink/55">
        One last look
      </p>
      <h1 className="section-title mt-3">Checkout</h1>
      <div className="mt-10 grid gap-12 md:grid-cols-[1fr_0.7fr]">
        <section>
          <h2 className="font-serif text-2xl font-semibold">In your bag</h2>
          <div className="mt-5 divide-y divide-line border-y border-line">
            {items.map(({ book, quantity }) => (
              <div key={book._id} className="flex items-center gap-4 py-4">
                <BookCover
                  src={book.coverImage}
                  alt=""
                  className="h-20 w-14 object-cover"
                />
                <div className="flex-1">
                  <p className="font-serif text-lg font-semibold">
                    {book.title}
                  </p>
                  <p className="text-sm text-ink/55">
                    {book.author} · Qty {quantity}
                  </p>
                </div>
                <p className="text-sm font-bold text-forest">
                  ${(book.price * quantity).toFixed(2)}
                </p>
              </div>
            ))}
          </div>
        </section>
        <aside className="h-fit border border-line p-6">
          <h2 className="font-serif text-2xl font-semibold">
            A note before you go
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-ink/65">
            This is a design preview. Your order is recorded, but no payment is
            collected.
          </p>
          <p className="mt-4 border-l-2 border-clay pl-3 font-serif italic text-forest">
            Pay on delivery / design preview
          </p>
          <div className="mt-7 flex justify-between border-t border-line pt-5 font-serif text-lg">
            <span>Subtotal</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div className="mt-2 flex justify-between text-sm text-ink/60">
            <span>Delivery</span>
            <span>Calculated later</span>
          </div>
          {error && (
            <p role="alert" className="mt-4 text-sm text-red-700">
              {error}
            </p>
          )}
          <button
            onClick={checkout}
            disabled={loading}
            className="btn-primary mt-7 w-full"
          >
            {loading
              ? "Placing your order…"
              : "Pay on delivery / design preview"}
          </button>
        </aside>
      </div>
    </main>
  );
}
