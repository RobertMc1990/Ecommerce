import client from './client';

export const fetchCart = async () => {
  const { data } = await client.get('/carts/mine');

  return data;
};

export const addCartItem = async ({ productId, qty = 1 }) => {
  const { data } = await client.post('/carts/mine/items', { productId, qty });

  return data;
};

export const updateCartItem = async ({ cartItemId, qty }) => {
  const { data } = await client.put(`/carts/mine/items/${cartItemId}`, { qty });

  return data;
};

export const removeCartItem = async (cartItemId) => {
  const { data } = await client.delete(`/carts/mine/items/${cartItemId}`);

  return data;
};

export const checkout = async (paymentInfo) => {
  const { data } = await client.post('/carts/mine/checkout', { paymentInfo });

  return data;
};
