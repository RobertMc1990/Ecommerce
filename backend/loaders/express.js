const cors = require('cors');
const express = require('express');
const session = require('express-session');
const morgan = require('morgan');
const pgSession = require('connect-pg-simple')(session);

const db = require('../db');
const { CLIENT_URL, IS_PRODUCTION, SESSION_SECRET } = require('../config');

module.exports = (app) => {
  if (!IS_PRODUCTION) {
    app.use(morgan('dev'));
  }

  // Credentials must be allowed for the session cookie to survive a cross-origin
  // request, which also means the origin cannot be the "*" wildcard.
  app.use(
    cors({
      origin: CLIENT_URL,
      credentials: true
    })
  );

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Behind Render's proxy the app only sees the internal hop, so it has to trust
  // the forwarded headers for secure cookies to be issued.
  if (IS_PRODUCTION) {
    app.set('trust proxy', 1);
  }

  // Sessions live in Postgres rather than in memory, so logins survive a restart
  // and work across multiple server instances.
  app.use(
    session({
      store: new pgSession({
        pool: db.pool,
        tableName: 'session',
        createTableIfMissing: true
      }),
      name: 'ecommerce.sid',
      secret: SESSION_SECRET,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: IS_PRODUCTION,
        maxAge: 24 * 60 * 60 * 1000
      }
    })
  );

  return app;
};
