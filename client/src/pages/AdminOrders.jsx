import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchAdminOrders,
  updateAdminOrderStatus,
} from "../features/ordersSlice.js";

export default function AdminOrders() {
  const dispatch = useDispatch();
  const { adminItems, loading, error } = useSelector((state) => state.orders);
  useEffect(() => {
    dispatch(fetchAdminOrders());
  }, [dispatch]);
  return (
    <main className="mx-auto max-w-[1200px] px-4 py-10 md:px-6 md:py-14">
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-magazine text-ink/55">
        Bookseller desk
      </p>
      <h1 className="section-title">All orders</h1>
      {error && (
        <p role="alert" className="mt-5 text-sm text-red-700">
          {error}
        </p>
      )}
      {loading && !adminItems.length ? (
        <p className="mt-8">Loading orders…</p>
      ) : (
        <div className="mt-8 divide-y divide-line border-y border-line">
          {adminItems.map((order) => (
            <article
              key={order._id}
              className="flex flex-wrap items-center justify-between gap-5 py-5"
            >
              <div>
                <p className="font-serif text-lg">
                  {order.user?.name || "Customer"}{" "}
                  <span className="font-sans text-xs text-ink/50">
                    · {order.user?.email}
                  </span>
                </p>
                <p className="mt-1 text-xs text-ink/55">
                  {new Date(order.createdAt).toLocaleString()} · $
                  {order.total.toFixed(2)}
                </p>
              </div>
              <select
                aria-label={`Order status for ${order._id}`}
                value={order.status}
                onChange={(event) =>
                  dispatch(
                    updateAdminOrderStatus({
                      orderId: order._id,
                      status: event.target.value,
                    }),
                  )
                }
                className="rounded-lg border border-line bg-paper px-3 py-2 text-sm focus:border-forest focus:outline-none focus:ring-1 focus:ring-forest"
              >
                {["pending", "paid", "cancelled"].map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </article>
          ))}
          {!adminItems.length && (
            <p className="py-8 text-sm text-ink/55">No orders to show.</p>
          )}
        </div>
      )}
    </main>
  );
}
