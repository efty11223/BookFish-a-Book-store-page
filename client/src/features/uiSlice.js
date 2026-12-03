import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiRequest } from "../services/api.js";

export const subscribeNewsletter = createAsyncThunk("ui/newsletter", (email) =>
  apiRequest("/newsletter", {
    method: "POST",
    body: JSON.stringify({ email }),
  }),
);

const getInitialDarkMode = () => {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem("folio-theme") === "dark";
};

const saveThemePreference = (darkMode) => {
  if (typeof window !== "undefined") {
    window.localStorage.setItem("folio-theme", darkMode ? "dark" : "light");
  }
};

const uiSlice = createSlice({
  name: "ui",
  initialState: {
    bagOpen: false,
    darkMode: getInitialDarkMode(),
    toast: null,
    newsletter: { loading: false, message: "", error: "" },
  },
  reducers: {
    openBag(state) {
      state.bagOpen = true;
    },
    closeBag(state) {
      state.bagOpen = false;
    },
    toggleDarkMode(state) {
      state.darkMode = !state.darkMode;
      saveThemePreference(state.darkMode);
    },
    showToast(state, action) {
      state.toast = action.payload;
    },
    clearToast(state) {
      state.toast = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(subscribeNewsletter.pending, (state) => {
        state.newsletter.loading = true;
        state.newsletter.error = "";
        state.newsletter.message = "";
      })
      .addCase(subscribeNewsletter.fulfilled, (state, action) => {
        state.newsletter.loading = false;
        state.newsletter.message = action.payload.message;
      })
      .addCase(subscribeNewsletter.rejected, (state, action) => {
        state.newsletter.loading = false;
        state.newsletter.error = action.error.message;
      });
  },
});

export const {
  openBag,
  closeBag,
  toggleDarkMode,
  showToast,
  clearToast,
} = uiSlice.actions;
export default uiSlice.reducer;
