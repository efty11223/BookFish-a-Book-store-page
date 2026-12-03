import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiRequest } from "../services/api.js";
import { logoutUser } from "./authSlice.js";

const normalize = (items) =>
  items.map(({ book, quantity }) => ({ book, quantity }));

export const fetchCart = createAsyncThunk("cart/fetch", () =>
  apiRequest("/cart"),
);
export const syncGuestCart = createAsyncThunk(
  "cart/syncGuest",
  async (items) => {
    for (const item of items) {
      await apiRequest("/cart", {
        method: "POST",
        body: JSON.stringify({
          bookId: item.book._id,
          quantity: item.quantity,
        }),
      });
    }
    return apiRequest("/cart");
  },
);
export const addCartItem = createAsyncThunk(
  "cart/add",
  ({ bookId, quantity = 1 }) =>
    apiRequest("/cart", {
      method: "POST",
      body: JSON.stringify({ bookId, quantity }),
    }),
);
export const updateCartItem = createAsyncThunk(
  "cart/update",
  ({ bookId, quantity }) =>
    apiRequest(`/cart/${bookId}`, {
      method: "PUT",
      body: JSON.stringify({ quantity }),
    }),
);
export const removeCartItem = createAsyncThunk("cart/remove", (bookId) =>
  apiRequest(`/cart/${bookId}`, { method: "DELETE" }),
);

const cartSlice = createSlice({
  name: "cart",
  initialState: { items: [], loading: false, error: null },
  reducers: {
    addGuestItem(state, action) {
      const { book, quantity = 1 } = action.payload;
      const existing = state.items.find((item) => item.book._id === book._id);
      if (existing)
        existing.quantity = Math.min(existing.quantity + quantity, book.stock);
      else state.items.push({ book, quantity: Math.min(quantity, book.stock) });
    },
    updateGuestItem(state, action) {
      const item = state.items.find(
        (entry) => entry.book._id === action.payload.bookId,
      );
      if (item)
        item.quantity = Math.min(
          Math.max(1, action.payload.quantity),
          item.book.stock,
        );
    },
    removeGuestItem(state, action) {
      state.items = state.items.filter(
        (item) => item.book._id !== action.payload,
      );
    },
    clearCart(state) {
      state.items = [];
      state.error = null;
    },
  },
  extraReducers(builder) {
    const fulfilled = (state, action) => {
      state.items = normalize(action.payload.items);
      state.loading = false;
      state.error = null;
    };
    const rejected = (state, action) => {
      state.loading = false;
      state.error = action.error.message;
    };
    [
      fetchCart,
      syncGuestCart,
      addCartItem,
      updateCartItem,
      removeCartItem,
    ].forEach((thunk) => {
      builder
        .addCase(thunk.pending, (state) => {
          state.loading = true;
          state.error = null;
        })
        .addCase(thunk.fulfilled, fulfilled)
        .addCase(thunk.rejected, rejected);
    });
    builder.addCase(logoutUser.fulfilled, (state) => {
      state.items = [];
      state.error = null;
    });
  },
});

export const { addGuestItem, updateGuestItem, removeGuestItem, clearCart } =
  cartSlice.actions;
export default cartSlice.reducer;
