import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import * as productsApi from '../apis/products';

export const loadProducts = createAsyncThunk('products/loadAll', async (params, { rejectWithValue }) => {
  try {
    return await productsApi.fetchProducts(params);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const loadProduct = createAsyncThunk('products/loadOne', async (productId, { rejectWithValue }) => {
  try {
    return await productsApi.fetchProduct(productId);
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

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    clearSelectedProduct(state) {
      state.selected = null;
      state.selectedStatus = 'idle';
      state.selectedError = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadProducts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loadProducts.fulfilled, (state, action) => {
        state.status = 'ready';
        state.items = action.payload;
      })
      .addCase(loadProducts.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.payload;
      })
      .addCase(loadProduct.pending, (state) => {
        state.selectedStatus = 'loading';
        state.selectedError = null;
        state.selected = null;
      })
      .addCase(loadProduct.fulfilled, (state, action) => {
        state.selectedStatus = 'ready';
        state.selected = action.payload;
      })
      .addCase(loadProduct.rejected, (state, action) => {
        state.selectedStatus = 'error';
        state.selectedError = action.payload;
      });
  }
});

export const { clearSelectedProduct } = productsSlice.actions;

export const selectProducts = (state) => state.products;

export default productsSlice.reducer;
