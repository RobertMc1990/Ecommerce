import client from './client';

export const fetchProducts = async (params = {}) => {
  const { data } = await client.get('/products', { params });

  return data;
};

export const fetchProduct = async (productId) => {
  const { data } = await client.get(`/products/${productId}`);

  return data;
};
