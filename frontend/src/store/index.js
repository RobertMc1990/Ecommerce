import { configureStore } from '@reduxjs/toolkit';

import authReducer from './authSlice';
import cartReducer from './cartSlice';
import ordersReducer from './ordersSlice';
import productsReducer from './productsSlice';

const reducer = {
  auth: authReducer,
  cart: cartReducer,
  orders: ordersReducer,
  products: productsReducer
};

/**
 * Builds an isolated store. The app uses the shared instance below; tests use this
 * so state cannot leak between cases.
 */
export const createStore = (preloadedState) =>
  configureStore({ reducer, preloadedState });

const store = createStore();

export default store;
