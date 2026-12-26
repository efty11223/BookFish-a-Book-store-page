import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { apiRequest } from "../api.js";
import BookCover from "../components/BookCover.jsx";

export default function Orders() {
  const [params] = useSearchParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOrders() {
      try {
        setLoading(true);
        const data = await apiRequest("/orders");
        setItems(data.orders);
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setLoading(false);
      }
    }
    loadOrders();
  }, []);

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-10 md:px-6 md:py-14">
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-magazine text-ink/55">
        Your reading history
      </p>
      <h1 className="section-title">Orders</h1>
      {params.get("placed") && (
        <p
          role="status"
          className="mt-6 border border-line p-4 text-sm text-forest"
        >
          Your design-preview order is in. Thank you for supporting independent
          bookselling.
        </p>
      )}
      {error && (
        <p role="alert" className="mt-6 text-sm text-red-700">
          {error}
        </p>
      )}
      {loading && !items.length ? (
        <p className="mt-8 text-ink/60">Gathering your order history…</p>
      ) : items.length ? (
        <div className="mt-8 space-y-5">
          {items.map((order) => (
            <article key={order._id} className="border border-line p-5 md:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
                <div>
                  <p className="font-sans text-[9px] uppercase tracking-magazine text-ink/45">
                    Order placed
                  </p>
                  <p className="mt-1 font-serif text-lg">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <span className="rounded-full border border-line px-3 py-1 text-xs font-medium text-forest">
                  {order.status}
                </span>
              </div>
              <div className="divide-y divide-line">
                {order.items.map((item, index) => (
                  <div
                    key={`${item.book?._id || index}`}
                    className="flex items-center gap-3 py-3"
                  >
                    {item.book && (
                      <BookCover
                        src={item.book.coverImage}
                        alt=""
                        className="h-14 w-10 object-cover"
                      />
                    )}
                    <p className="flex-1 font-serif text-sm">
                      {item.book?.title || "A Folio book"}{" "}
                      <span className="font-sans text-xs text-ink/50">
                        × {item.quantity}
                      </span>
                    </p>
                    <p className="text-sm">
                      ${(item.priceAtPurchase * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex justify-between border-t border-line pt-4 font-serif text-lg">
                <span>Total</span>
                <span>${order.total.toFixed(2)}</span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-8 border border-line p-8 text-center">
          <p className="font-serif text-2xl">No orders just yet.</p>
          <Link
            to="/"
            className="mt-4 inline-block text-sm text-forest underline"
          >
            Find your next read
          </Link>
        </div>
      )}
    </main>
  );
}
