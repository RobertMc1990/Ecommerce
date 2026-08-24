const { createProxyMiddleware } = require('http-proxy-middleware');

const API_TARGET = process.env.API_PROXY_TARGET || 'http://localhost:5000';

/**
 * Forwards /api and /docs to the Express server during development.
 *
 * This is used instead of the simpler "proxy" field in package.json because that
 * shortcut skips requests whose Accept header prefers text/html. OAuth sign-in is
 * exactly that kind of request: the browser navigates to /api/auth/google as a
 * top-level page load, and it has to reach the API rather than be answered with
 * index.html.
 */
module.exports = (app) => {
  app.use(
    ['/api', '/docs'],
    createProxyMiddleware({
      target: API_TARGET,
      changeOrigin: true
    })
  );
};
