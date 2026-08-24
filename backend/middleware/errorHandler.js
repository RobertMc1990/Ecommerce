const { IS_PRODUCTION } = require('../config');

// eslint-disable-next-line no-unused-vars -- Express identifies error handlers by arity.
module.exports = function errorHandler(err, req, res, next) {
  const status = err.status || err.statusCode || 500;

  // Unexpected failures should not leak internals to the client, but they still
  // belong in the server log.
  if (status >= 500) {
    console.error(err);
  }

  const message =
    status >= 500 && IS_PRODUCTION ? 'Something went wrong on our end' : err.message;

  res.status(status).json({ message, status });
};
