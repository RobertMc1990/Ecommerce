import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import * as ordersApi from '../apis/orders';
import { logoutUser } from './authSlice';

export const loadOrders = createAsyncThunk('orders/loadAll', async (_, { rejectWithValue }) => {
  try {
    return await ordersApi.fetchOrders();
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const loadOrder = createAsyncThunk('orders/loadOne', async (orderId, { rejectWithValue }) => {
  try {
    return await ordersApi.fetchOrder(orderId);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const initialState = {
  items: [],
  status: 'idle',
  error: null,
  selected: null,
  selectedStatus: 'idle',
  selectedError: null
};

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadOrders.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loadOrders.fulfilled, (state, action) => {
        state.status = 'ready';
        state.items = action.payload;
      })
      .addCase(loadOrders.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.payload;
      })
      .addCase(loadOrder.pending, (state) => {
        state.selectedStatus = 'loading';
        state.selectedError = null;
        state.selected = null;
      })
      .addCase(loadOrder.fulfilled, (state, action) => {
        state.selectedStatus = 'ready';
        state.selected = action.payload;
      })
      .addCase(loadOrder.rejected, (state, action) => {
        state.selectedStatus = 'error';
        state.selectedError = action.payload;
      })
      // Order history is per-user data and must not linger for the next visitor.
      .addCase(logoutUser.fulfilled, () => initialState);
  }
});

export const selectOrders = (state) => state.orders;

export default ordersSlice.reducer;
