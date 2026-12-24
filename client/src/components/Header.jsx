import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LogOut, Menu, Moon, Search, ShoppingBag, Sun, X } from "lucide-react";
import { logoutUser } from "../features/authSlice.js";
import { openBag, toggleDarkMode } from "../features/uiSlice.js";

const links = [
  ["Cover Story", "#cover-story"],
  ["The Shelf", "#the-shelf"],
  ["Book of the Month", "#book-of-the-month"],
  ["The Chart", "#the-chart"],
  ["Columns", "#columns"],
];

export default function Header() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector((state) => state.auth.user);
  const isAdmin = user?.role === "admin";
  const darkMode = useSelector((state) => state.ui.darkMode);
  const count = useSelector((state) =>
    state.cart.items.reduce((sum, item) => sum + item.quantity, 0),
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => setMobileMenuOpen(false), [location.pathname]);

  const onLogout = async () => {
    await dispatch(logoutUser());
    navigate("/");
  };
  const navigation = (className = "") => (
    <nav aria-label="Main navigation" className={className}>
      {links.map(([label, href]) => (
        <a
          key={href}
          href={`/${href}`}
          onClick={() => setMobileMenuOpen(false)}
          className="py-2 font-medium transition-colors hover:text-forest"
        >
          {label}
        </a>
      ))}
    </nav>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/85 backdrop-blur">
      <div className=" flex  flex-wrap items-center  justify-between gap-x-4 px-4 py-3 md:px-6">
        <Link
          to="/"
          className="font-serif text-[40px] font-semibold leading-none tracking-[-0.06em] text-ink md:text-[56px]"
        >
          {
            <img
              className="h-[48px] w-auto mb-1"
              src="/bookfish-transparent2.png"
              alt="BookFish"
            />
          }
        </Link>
        {navigation("hidden items-center gap-5 lg:gap-7 md:flex")}
        <div className="ml-auto flex items-center gap-3 md:ml-0 md:gap-4">
          <a
            href="/#the-shelf"
            aria-label="Search books"
            className="text-ink/70 transition-colors hover:text-forest"
          >
            <Search size={18} />
          </a>
          <button
            onClick={() => dispatch(toggleDarkMode())}
            aria-label={`Switch to ${darkMode ? "light" : "dark"} mode`}
            className="text-ink/70 transition-colors hover:text-forest"
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          {user ? (
            <div className="flex items-center gap-2 ">
              {isAdmin && (
                <>
                  <Link
                    to="/admin/orders"
                    className="hidden text-sm font-medium text-ink/75 hover:text-forest lg:inline"
                  >
                    Admin
                  </Link>
                  <Link
                    to="/admin/users"
                    className="hidden text-sm text-ink/75 hover:text-forest xl:inline"
                  >
                    Users
                  </Link>
                </>
              )}
              <Link
                to="/orders"
                className="hidden max-w-24 truncate text-ink/75 hover:text-forest md:inline"
              >
                {user.name}
              </Link>
              <button
                onClick={onLogout}
                aria-label="Log out"
                className="text-ink/70 transition-colors hover:text-forest"
              >
                <LogOut size={17} />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className=" font-medium text-ink/80 hover:text-forest"
            >
              Log in
            </Link>
          )}
          <button
            onClick={() => dispatch(openBag())}
            className="flex items-center gap-1.5 text-sm"
            aria-label={`Open bag, ${count} items`}
          >
            <ShoppingBag size={18} />
            <span className="font-medium">
              Bag{" "}
              <span className="text-stone-50 bg-forest w-8 h-8 px-2 py-1 rounded-full">
                {count}
              </span>
            </span>
          </button>
          <button
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            className="md:hidden"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        {mobileMenuOpen &&
          navigation(
            "flex w-full flex-col border-t border-line pt-3 md:hidden",
          )}
      </div>
    </header>
  );
}
