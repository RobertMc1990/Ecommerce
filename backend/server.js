const express = require('express');

const loaders = require('./loaders');
const { PORT, NODE_ENV } = require('./config');

const app = express();

loaders(app);

const server = app.listen(PORT, () => {
  console.log(`E-commerce API listening on http://localhost:${PORT} (${NODE_ENV})`);
  console.log(`API docs available at http://localhost:${PORT}/docs`);
});

const shutdown = (signal) => {
  console.log(`\n${signal} received, shutting down.`);
  server.close(() => process.exit(0));
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

module.exports = app;
