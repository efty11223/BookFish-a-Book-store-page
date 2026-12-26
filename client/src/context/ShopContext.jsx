import { createContext, useContext, useEffect, useRef, useState } from "react";
import { apiRequest } from "../api.js";

// This context holds the things many pages need: the logged-in user,
// the bag, dark mode and the toast message. Pages get them with useShop().
const ShopContext = createContext(null);

export function ShopProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [cartLoading, setCartLoading] = useState(false);
  const [cartError, setCartError] = useState("");
  const [bagOpen, setBagOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("folio-theme") === "dark",
  );

  // We keep a copy of the bag in a ref so checkUser can see the guest
  // items even though it runs only once when the page loads.
  const cartItemsRef = useRef([]);
  useEffect(() => {
    cartItemsRef.current = cartItems;
  }, [cartItems]);

  // Dark mode is just a "dark" class on the page. Tailwind and our CSS
  // variables do the rest.
  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  function toggleDarkMode() {
    const nextDarkMode = !darkMode;
    setDarkMode(nextDarkMode);
    localStorage.setItem("folio-theme", nextDarkMode ? "dark" : "light");
  }

  function showToast(message) {
    setToast(message);
  }

  // Hide the toast by itself after 2 seconds.
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2000);
    return () => clearTimeout(timer);
  }, [toast]);

  function openBag() {
    setBagOpen(true);
  }

  function closeBag() {
    setBagOpen(false);
  }

  async function fetchCart() {
    const data = await apiRequest("/cart");
    setCartItems(data.items);
    setCartError("");
  }

  // A guest bag only lives in this state. After login we send those items
  // to the server one by one, then load the saved cart. That way books
  // added before logging in are not lost.
  async function mergeGuestCart(guestItems) {
    try {
      setCartLoading(true);
      for (const item of guestItems) {
        await apiRequest("/cart", {
          method: "POST",
          body: JSON.stringify({
            bookId: item.book._id,
            quantity: item.quantity,
          }),
        });
      }
      await fetchCart();
    } catch (error) {
      setCartError(error.message);
    } finally {
      setCartLoading(false);
    }
  }

  async function loadCartAfterLogin() {
    const guestItems = cartItemsRef.current;
    if (guestItems.length > 0) {
      await mergeGuestCart(guestItems);
    } else {
      try {
        await fetchCart();
      } catch (error) {
        setCartError(error.message);
      }
    }
  }

  // When the page loads, ask the server who we are. The cookie tells the
  // server, so refreshing the page does not log us out.
  useEffect(() => {
    async function checkUser() {
      try {
        const data = await apiRequest("/auth/me");
        setUser(data.user);
        await loadCartAfterLogin();
      } catch {
        setUser(null);
      } finally {
        setAuthChecked(true);
      }
    }
    checkUser();
    // This should run only once, when the app first loads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function register(values) {
    const data = await apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify(values),
    });
    setUser(data.user);
    await loadCartAfterLogin();
    return data.user;
  }

  async function login(values) {
    const data = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify(values),
    });
    setUser(data.user);
    await loadCartAfterLogin();
    return data.user;
  }

  async function logout() {
    try {
      await apiRequest("/auth/logout", { method: "POST", body: "{}" });
    } catch {
      // Even if the request fails, clear the user and bag on this device.
    }
    setUser(null);
    setCartItems([]);
    setCartError("");
  }

  async function addToBag(book, quantity = 1) {
    if (!user) {
      // Guest: just update the bag in state, capped at the stock.
      setCartItems((items) => {
        const existing = items.find((item) => item.book._id === book._id);
        if (existing) {
          return items.map((item) =>
            item.book._id === book._id
              ? {
                  ...item,
                  quantity: Math.min(item.quantity + quantity, book.stock),
                }
              : item,
          );
        }
        return [...items, { book, quantity: Math.min(quantity, book.stock) }];
      });
      return;
    }

    try {
      setCartLoading(true);
      setCartError("");
      const data = await apiRequest("/cart", {
        method: "POST",
        body: JSON.stringify({ bookId: book._id, quantity }),
      });
      setCartItems(data.items);
    } catch (error) {
      setCartError(error.message);
      throw error;
    } finally {
      setCartLoading(false);
    }
  }

  async function updateQuantity(bookId, quantity) {
    if (!user) {
      setCartItems((items) =>
        items.map((item) =>
          item.book._id === bookId
            ? {
                ...item,
                quantity: Math.min(
                  Math.max(1, quantity),
                  item.book.stock,
                ),
              }
            : item,
        ),
      );
      return;
    }

    try {
      setCartLoading(true);
      setCartError("");
      const data = await apiRequest(`/cart/${bookId}`, {
        method: "PUT",
        body: JSON.stringify({ quantity }),
      });
      setCartItems(data.items);
    } catch (error) {
      setCartError(error.message);
    } finally {
      setCartLoading(false);
    }
  }

  async function removeFromBag(bookId) {
    if (!user) {
      setCartItems((items) =>
        items.filter((item) => item.book._id !== bookId),
      );
      return;
    }

    try {
      setCartLoading(true);
      setCartError("");
      const data = await apiRequest(`/cart/${bookId}`, { method: "DELETE" });
      setCartItems(data.items);
    } catch (error) {
      setCartError(error.message);
    } finally {
      setCartLoading(false);
    }
  }

  function clearBag() {
    setCartItems([]);
    setCartError("");
  }

  const value = {
    user,
    authChecked,
    cartItems,
    cartLoading,
    cartError,
    bagOpen,
    darkMode,
    toast,
    register,
    login,
    logout,
    addToBag,
    updateQuantity,
    removeFromBag,
    clearBag,
    openBag,
    closeBag,
    toggleDarkMode,
    showToast,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  return useContext(ShopContext);
}
