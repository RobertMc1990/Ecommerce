import client from './client';

export const fetchMe = async () => {
  const { data } = await client.get('/users/me');

  return data;
};

export const updateUser = async (userId, details) => {
  const { data } = await client.put(`/users/${userId}`, details);

  return data;
};
