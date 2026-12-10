import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiRequest } from "../services/api.js";

export const fetchBooks = createAsyncThunk("books/fetch", (params = {}) => {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value),
  );
  return apiRequest(`/books?${query.toString()}`);
});
export const fetchBook = createAsyncThunk("books/fetchOne", (id) =>
  apiRequest(`/books/${id}`),
);

const booksSlice = createSlice({
  name: "books",
  initialState: {
    items: [],
    current: null,
    loading: false,
    error: null,
    fetchBooksRequestId: null,
  },
  reducers: {
    clearCurrentBook(state) {
      state.current = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchBooks.pending, (state, action) => {
        state.loading = true;
        state.error = null;
        state.fetchBooksRequestId = action.meta.requestId;
      })
      .addCase(fetchBooks.fulfilled, (state, action) => {
        if (state.fetchBooksRequestId !== action.meta.requestId) return;
        state.items = action.payload.books;
        state.loading = false;
        state.fetchBooksRequestId = null;
      })
      .addCase(fetchBooks.rejected, (state, action) => {
        if (state.fetchBooksRequestId !== action.meta.requestId) return;
        state.loading = false;
        state.error = action.error.message;
        state.fetchBooksRequestId = null;
      })
      .addCase(fetchBook.pending, (state) => {
        state.loading = true;
        state.current = null;
        state.error = null;
      })
      .addCase(fetchBook.fulfilled, (state, action) => {
        state.current = action.payload.book;
        state.loading = false;
      })
      .addCase(fetchBook.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export const { clearCurrentBook } = booksSlice.actions;
export default booksSlice.reducer;
