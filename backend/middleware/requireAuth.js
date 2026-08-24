const createError = require('http-errors');

/**
 * Blocks a request unless it carries a valid login session. The 401 is what lets
 * the frontend bounce the visitor to the login page.
 */
module.exports = function requireAuth(req, res, next) {
  if (typeof req.isAuthenticated === 'function' && req.isAuthenticated() && req.user) {
    return next();
  }

  return next(createError(401, 'You must be logged in to do that'));
};
