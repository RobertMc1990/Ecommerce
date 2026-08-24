require('dotenv').config();

const toBool = (value) => value === 'true' || value === '1';

const PORT = Number(process.env.PORT) || 5000;

// Render injects RENDER_EXTERNAL_URL, which lets a deployed instance work out its
// own public address instead of needing it hard-coded.
const PUBLIC_URL = process.env.APP_URL || process.env.RENDER_EXTERNAL_URL || `http://localhost:${PORT}`;

const config = {
  PORT,
  PUBLIC_URL,
  NODE_ENV: process.env.NODE_ENV || 'development',
  IS_PRODUCTION: process.env.NODE_ENV === 'production',
  SESSION_SECRET: process.env.SESSION_SECRET || 'dev_only_session_secret_change_me',
  // In production the API also serves the React bundle, so the client shares the
  // API's origin; in development the CRA dev server has its own.
  CLIENT_URL:
    process.env.CLIENT_URL || process.env.RENDER_EXTERNAL_URL || 'http://localhost:3000',

  DB: {
    // Render (and most hosts) inject a single connection string.
    CONNECTION_STRING: process.env.DATABASE_URL,
    SSL: toBool(process.env.PGSSL),
    PGHOST: process.env.PGHOST || 'localhost',
    PGUSER: process.env.PGUSER || 'admin',
    PGDATABASE: process.env.PGDATABASE || 'ecommerce_project',
    PGPASSWORD: process.env.PGPASSWORD || 'password',
    PGPORT: Number(process.env.PGPORT) || 5433
  },

  GOOGLE: {
    CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
    CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
    CALLBACK_URL: process.env.GOOGLE_CALLBACK_URL || `${PUBLIC_URL}/api/auth/google/callback`
  },

  FACEBOOK: {
    CLIENT_ID: process.env.FACEBOOK_CLIENT_ID,
    CLIENT_SECRET: process.env.FACEBOOK_CLIENT_SECRET,
    CALLBACK_URL: process.env.FACEBOOK_CALLBACK_URL || `${PUBLIC_URL}/api/auth/facebook/callback`
  }
};

// Third-party strategies stay dormant until their credentials are supplied, so the
// app boots cleanly without OAuth keys.
config.GOOGLE.ENABLED = Boolean(config.GOOGLE.CLIENT_ID && config.GOOGLE.CLIENT_SECRET);
config.FACEBOOK.ENABLED = Boolean(config.FACEBOOK.CLIENT_ID && config.FACEBOOK.CLIENT_SECRET);

module.exports = config;
