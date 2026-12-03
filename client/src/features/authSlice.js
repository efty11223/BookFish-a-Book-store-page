import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiRequest } from "../services/api.js";

export const hydrateAuth = createAsyncThunk("auth/hydrate", () =>
  apiRequest("/auth/me"),
);
export const registerUser = createAsyncThunk("auth/register", (values) =>
  apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(values),
  }),
);
export const loginUser = createAsyncThunk("auth/login", (values) =>
  apiRequest("/auth/login", { method: "POST", body: JSON.stringify(values) }),
);
export const logoutUser = createAsyncThunk("auth/logout", () =>
  apiRequest("/auth/logout", { method: "POST", body: "{}" }),
);

const authSlice = createSlice({
  name: "auth",
  initialState: { user: null, status: "idle", loading: false, error: null },
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(hydrateAuth.pending, (state) => {
        state.status = "loading";
      })
      .addCase(hydrateAuth.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.status = "ready";
      })
      .addCase(hydrateAuth.rejected, (state) => {
        state.user = null;
        state.status = "ready";
      })
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.loading = false;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.loading = false;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
