const fs = require('fs');
const path = require('path');
const express = require('express');

/**
 * In production the API also serves the compiled React bundle, which lets the
 * whole app deploy as a single Render service and keeps the session cookie
 * same-origin.
 */
module.exports = (app) => {
  const buildPath = path.resolve(__dirname, '../../frontend/build');

  if (!fs.existsSync(buildPath)) {
    console.warn(`No frontend build found at ${buildPath}; serving API only.`);
    return;
  }

  app.use(express.static(buildPath));

  // Client-side routing means unknown paths must still return index.html so the
  // React router can resolve them.
  app.get('*', (req, res) => {
    res.sendFile(path.join(buildPath, 'index.html'));
  });
};
