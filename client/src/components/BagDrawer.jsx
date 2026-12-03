import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Minus, Plus, X } from "lucide-react";
import {
  addCartItem,
  removeCartItem,
  updateCartItem,
  addGuestItem,
  updateGuestItem,
  removeGuestItem,
} from "../features/cartSlice.js";
import { closeBag } from "../features/uiSlice.js";
import BookCover from "./BookCover.jsx";

export default function BagDrawer() {
  const dispatch = useDispatch();
  const { bagOpen } = useSelector((state) => state.ui);
  const { user } = useSelector((state) => state.auth);
  const { items, loading, error } = useSelector((state) => state.cart);
  const subtotal = items.reduce(
    (sum, item) => sum + item.book.price * item.quantity,
    0,
  );

  const changeQuantity = (item, quantity) => {
    if (user) dispatch(updateCartItem({ bookId: item.book._id, quantity }));
    else dispatch(updateGuestItem({ bookId: item.book._id, quantity }));
  };
  const remove = (item) => {
    if (user) dispatch(removeCartItem(item.book._id));
    else dispatch(removeGuestItem(item.book._id));
  };

  return (
    <>
      {bagOpen && (
        <button
          aria-label="Close bag"
          onClick={() => dispatch(closeBag())}
          className="fixed inset-0 z-40 bg-ink/45"
        />
      )}
      <aside
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-none flex-col bg-paper shadow-lg transition-transform duration-300 md:w-[380px] md:max-w-[380px] ${bagOpen ? "translate-x-0" : "translate-x-full"}`}
        aria-label="Shopping bag"
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <div>
            <p className="font-sans text-[10px] uppercase tracking-magazine text-ink/50">
              Your reading list
            </p>
            <h2 className="mt-1 font-serif text-2xl">
              The Bag{" "}
              <span className="text-sm text-ink/50">({items.length})</span>
            </h2>
          </div>
          <button
            onClick={() => dispatch(closeBag())}
            aria-label="Close bag"
            className="p-2"
          >
            <X size={19} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6">
          {error && (
            <p role="alert" className="mt-4 text-sm text-red-700">
              {error}
            </p>
          )}
          {items.length ? (
            items.map((item) => (
              <div
                key={item.book._id}
                className="flex gap-4 border-b border-line py-5"
              >
                <BookCover
                  src={item.book.coverImage}
                  alt=""
                  className="h-28 w-20 object-cover"
                />
                <div className="flex min-w-0 flex-1 flex-col">
                  <Link
                    to={`/books/${item.book._id}`}
                    onClick={() => dispatch(closeBag())}
                    className="font-serif text-lg leading-tight"
                  >
                    {item.book.title}
                  </Link>
                  <p className="mt-1 text-xs text-ink/60">{item.book.author}</p>
                  <p className="mt-2 text-sm font-bold text-forest">
                    ${item.book.price.toFixed(2)}
                  </p>
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() =>
                          item.quantity > 1 &&
                          changeQuantity(item, item.quantity - 1)
                        }
                        aria-label="Decrease quantity"
                        className="rounded-full border border-line p-1"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="text-xs">{item.quantity}</span>
                      <button
                        onClick={() => changeQuantity(item, item.quantity + 1)}
                        disabled={item.quantity >= item.book.stock}
                        aria-label="Increase quantity"
                        className="rounded-full border border-line p-1 disabled:opacity-40"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                    <button
                      onClick={() => remove(item)}
                      className="text-xs text-ink/50 underline underline-offset-2"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
              <p className="font-serif text-2xl">Your bag is empty</p>
              <Link
                to="/#the-shelf"
                onClick={() => dispatch(closeBag())}
                className="btn-secondary mt-5"
              >
                Browse the shelf
              </Link>
            </div>
          )}
        </div>
        <div className="border-t border-line px-6 py-5">
          <div className="mb-4 flex justify-between font-serif text-lg">
            <span>Subtotal</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <Link
            to={items.length ? "/checkout" : "#"}
            onClick={() => items.length && dispatch(closeBag())}
            className={`btn-primary w-full ${!items.length || loading ? "pointer-events-none opacity-50" : ""}`}
          >
            Checkout
          </Link>
          {!user && (
            <p className="mt-3 text-center text-xs text-ink/55">
              Your bag stays on this device until you log in.
            </p>
          )}
        </div>
      </aside>
    </>
  );
}
