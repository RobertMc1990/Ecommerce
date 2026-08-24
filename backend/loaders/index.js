const createError = require('http-errors');

const errorHandler = require('../middleware/errorHandler');
const expressLoader = require('./express');
const passportLoader = require('./passport');
const routeLoader = require('../routes');
const staticLoader = require('./static');
const swaggerLoader = require('./swagger');
const { IS_PRODUCTION } = require('../config');

module.exports = (app) => {
  expressLoader(app);
  passportLoader(app);
  swaggerLoader(app);
  routeLoader(app);

  // Unmatched API paths get a JSON 404 instead of Express's HTML default.
  app.use('/api', (req, res, next) => {
    next(createError(404, `No API route for ${req.method} ${req.originalUrl}`));
  });

  if (IS_PRODUCTION) {
    staticLoader(app);
  }

  app.use(errorHandler);

  return app;
};
