import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import * as cartApi from '../apis/cart';
import { loadSession, loginUser, logoutUser, registerUser } from './authSlice';

export const loadCart = createAsyncThunk('cart/load', async (_, { rejectWithValue }) => {
  try {
    return await cartApi.fetchCart();
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const addItemToCart = createAsyncThunk('cart/addItem', async (payload, { rejectWithValue }) => {
  try {
    return await cartApi.addCartItem(payload);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const updateCartItemQty = createAsyncThunk('cart/updateItem', async (payload, { rejectWithValue }) => {
  try {
    return await cartApi.updateCartItem(payload);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const removeItemFromCart = createAsyncThunk('cart/removeItem', async (cartItemId, { rejectWithValue }) => {
  try {
    return await cartApi.removeCartItem(cartItemId);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const submitCheckout = createAsyncThunk('cart/checkout', async (paymentInfo, { rejectWithValue }) => {
  try {
    return await cartApi.checkout(paymentInfo);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const emptyCart = { id: null, items: [], total: 0 };

const initialState = {
  ...emptyCart,
  status: 'idle',
  // Tracked separately so a slow add-to-cart click can show a spinner without
  // blanking the cart that is already on screen.
  pending: false,
  error: null,
  lastOrder: null
};

/**
 * Every cart mutation on the server responds with the full refreshed cart, so the
 * client can simply adopt it rather than trying to patch its own copy.
 */
const adoptCart = (state, cart) => {
  state.id = cart?.id ?? null;
  state.items = cart?.items ?? [];
  state.total = cart?.total ?? 0;
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    clearCartError(state) {
      state.error = null;
    },
    clearLastOrder(state) {
      state.lastOrder = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadCart.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(loadCart.fulfilled, (state, action) => {
        state.status = 'ready';
        adoptCart(state, action.payload);
      })
      .addCase(loadCart.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.payload;
      });

    // The session endpoints return the cart alongside the user, which saves a
    // second round trip on sign-in and on page load.
    for (const thunk of [loadSession, loginUser, registerUser]) {
      builder.addCase(thunk.fulfilled, (state, action) => {
        if (action.payload?.cart) {
          adoptCart(state, action.payload.cart);
          state.status = 'ready';
        } else {
          adoptCart(state, emptyCart);
        }
      });
    }

    builder.addCase(logoutUser.fulfilled, (state) => {
      adoptCart(state, emptyCart);
      state.status = 'idle';
    });

    for (const thunk of [addItemToCart, updateCartItemQty, removeItemFromCart]) {
      builder
        .addCase(thunk.pending, (state) => {
          state.pending = true;
          state.error = null;
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state.pending = false;
          state.status = 'ready';
          adoptCart(state, action.payload);
        })
        .addCase(thunk.rejected, (state, action) => {
          state.pending = false;
          state.error = action.payload;
        });
    }

    builder
      .addCase(submitCheckout.pending, (state) => {
        state.pending = true;
        state.error = null;
      })
      .addCase(submitCheckout.fulfilled, (state, action) => {
        state.pending = false;
        state.lastOrder = action.payload;
        // Checking out empties the cart and opens a fresh one server-side.
        adoptCart(state, emptyCart);
      })
      .addCase(submitCheckout.rejected, (state, action) => {
        state.pending = false;
        state.error = action.payload;
      });
  }
});

export const { clearCartError, clearLastOrder } = cartSlice.actions;

export const selectCart = (state) => state.cart;
export const selectCartItems = (state) => state.cart.items;
export const selectCartCount = (state) =>
  state.cart.items.reduce((count, item) => count + item.qty, 0);

export default cartSlice.reducer;
