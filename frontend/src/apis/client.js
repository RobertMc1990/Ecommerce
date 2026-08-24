import axios from 'axios';

/**
 * All requests go to a relative /api path. In development the CRA dev server
 * proxies that to the API (see the "proxy" field in package.json); in production
 * the API serves the built bundle itself. Either way the requests are
 * same-origin, so the session cookie travels with them.
 */
const client = axios.create({
  baseURL: '/api',
  withCredentials: true
});

/**
 * Normalises API failures into an Error carrying the server's message and status,
 * so screens can show something useful instead of "Request failed with code 500".
 */
const toApiError = (err) => {
  const status = err.response?.status;
  const message =
    err.response?.data?.message ||
    (status ? `Request failed (${status})` : 'Unable to reach the server');

  const apiError = new Error(message);
  apiError.status = status;

  return apiError;
};

client.interceptors.response.use(
  (response) => response,
  (err) => Promise.reject(toApiError(err))
);

export default client;
