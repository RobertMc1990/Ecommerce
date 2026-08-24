import client from './client';

export const fetchOrders = async () => {
  const { data } = await client.get('/orders');

  return data;
};

export const fetchOrder = async (orderId) => {
  const { data } = await client.get(`/orders/${orderId}`);

  return data;
};
