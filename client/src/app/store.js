import { configureStore } from "@reduxjs/toolkit";
import auth from "../features/authSlice.js";
import cart from "../features/cartSlice.js";
import books from "../features/booksSlice.js";
import ui from "../features/uiSlice.js";
import orders from "../features/ordersSlice.js";
import users from "../features/usersSlice.js";

export const store = configureStore({
  reducer: { auth, cart, books, ui, orders, users },
});
