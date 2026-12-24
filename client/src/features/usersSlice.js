import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiRequest } from "../services/api.js";

export const fetchAdminUsers = createAsyncThunk("users/fetchAdmin", () =>
  apiRequest("/admin/users"),
);

export const updateAdminUserRole = createAsyncThunk(
  "users/updateRole",
  ({ userId, role }) =>
    apiRequest(`/admin/users/${userId}/role`, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    }),
);

const usersSlice = createSlice({
  name: "users",
  initialState: { items: [], loading: false, error: null },
  extraReducers(builder) {
    builder
      .addCase(fetchAdminUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminUsers.fulfilled, (state, action) => {
        state.items = action.payload.users;
        state.loading = false;
      })
      .addCase(fetchAdminUsers.rejected, (state, action) => {
        state.error = action.error.message;
        state.loading = false;
      })
      .addCase(updateAdminUserRole.fulfilled, (state, action) => {
        const index = state.items.findIndex(
          (user) => user._id === action.payload.user._id,
        );
        if (index >= 0) state.items[index] = action.payload.user;
        state.error = null;
      })
      .addCase(updateAdminUserRole.rejected, (state, action) => {
        state.error = action.error.message;
      });
  },
});

export default usersSlice.reducer;
