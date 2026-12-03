import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiRequest } from "../services/api.js";

export const placeOrder = createAsyncThunk("orders/place", () =>
  apiRequest("/orders", { method: "POST", body: "{}" }),
);
export const fetchOrders = createAsyncThunk("orders/fetch", () =>
  apiRequest("/orders"),
);
export const fetchAdminOrders = createAsyncThunk("orders/fetchAdmin", () =>
  apiRequest("/admin/orders"),
);
export const updateAdminOrderStatus = createAsyncThunk(
  "orders/updateAdminStatus",
  ({ orderId, status }) =>
    apiRequest(`/admin/orders/${orderId}`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),
);

const ordersSlice = createSlice({
  name: "orders",
  initialState: {
    items: [],
    adminItems: [],
    latest: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearLatestOrder(state) {
      state.latest = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(placeOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.latest = action.payload.order;
        state.loading = false;
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.error = action.error.message;
        state.loading = false;
      })
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.items = action.payload.orders;
        state.loading = false;
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.error = action.error.message;
        state.loading = false;
      })
      .addCase(fetchAdminOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminOrders.fulfilled, (state, action) => {
        state.adminItems = action.payload.orders;
        state.loading = false;
      })
      .addCase(fetchAdminOrders.rejected, (state, action) => {
        state.error = action.error.message;
        state.loading = false;
      })
      .addCase(updateAdminOrderStatus.fulfilled, (state, action) => {
        const index = state.adminItems.findIndex(
          (order) => order._id === action.payload.order._id,
        );
        if (index >= 0)
          state.adminItems[index] = {
            ...state.adminItems[index],
            status: action.payload.order.status,
          };
      })
      .addCase(updateAdminOrderStatus.rejected, (state, action) => {
        state.error = action.error.message;
      });
  },
});

export const { clearLatestOrder } = ordersSlice.actions;
export default ordersSlice.reducer;
