import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Order } from "../../types/Order";

// Type for the order state in Redux
interface OrderState {
  orders: Order[];
  loading: boolean;
  error: string | null;
}
// Start state, empty list, no loading and no error
const initialState: OrderState = {
  orders: [],
  loading: false,
  error: null,
};
// Slice with reducers and actions for orders
const orderSlice = createSlice({
  name: "order",
  initialState,
  reducers: {
    // Set the whole order list and reset loading and error
    setOrders(state, action: PayloadAction<Order[]>) {
      state.orders = action.payload;
      state.loading = false;
      state.error = null;
    },
    // Add a new order at the start of the list
    addOrder(state, action: PayloadAction<Order>) {
      state.orders.unshift(action.payload);
    },
    // Update an order by its _id
    updateOrder(state, action: PayloadAction<Order>) {
      const index = state.orders.findIndex(o => o._id === action.payload._id);
      if (index !== -1) state.orders[index] = action.payload;
    },
    // Remove an order by its _id
    deleteOrder(state, action: PayloadAction<string>) {
      state.orders = state.orders.filter(o => o._id !== action.payload);
    },
    // Set the loading status (true or false)
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    // Set the error message or null if there is no error
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
  },
});

export const {
  setOrders,
  addOrder,
  updateOrder,
  deleteOrder,
  setLoading,
  setError,
} = orderSlice.actions;

export default orderSlice.reducer;
