import client from './client';

export const register = async (details) => {
  const { data } = await client.post('/auth/register', details);

  return data;
};

export const login = async (credentials) => {
  const { data } = await client.post('/auth/login', credentials);

  return data;
};

export const logout = async () => {
  const { data } = await client.post('/auth/logout');

  return data;
};

export const fetchSession = async () => {
  const { data } = await client.get('/auth/logged_in');

  return data;
};

export const fetchProviders = async () => {
  const { data } = await client.get('/auth/providers');

  return data;
};
