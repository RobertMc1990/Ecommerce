const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const swaggerUi = require('swagger-ui-express');

module.exports = (app) => {
  const specPath = path.resolve(__dirname, '../swagger.yml');

  try {
    const swaggerDocument = yaml.load(fs.readFileSync(specPath, 'utf8'));

    app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
  } catch (err) {
    // Missing or malformed docs should not stop the API from serving traffic.
    console.warn(`Skipping API docs: ${err.message}`);
  }
};
