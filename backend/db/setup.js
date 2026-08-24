const fs = require('fs');
const path = require('path');
const db = require('./index');

const DROP_STATEMENT = `
  DROP TABLE IF EXISTS "orderItems", orders, "cartItems", carts, products, users, session CASCADE;
`;

(async () => {
  const shouldDrop = process.argv.includes('--drop');

  try {
    if (shouldDrop) {
      console.log('Dropping existing tables...');
      await db.query(DROP_STATEMENT);
    }

    const schema = fs.readFileSync(path.resolve(__dirname, 'schema.sql'), 'utf8');
    await db.query(schema);

    console.log('Database schema is ready.');
  } catch (err) {
    console.error('Failed to set up the database:', err.message);
    process.exitCode = 1;
  } finally {
    await db.pool.end();
  }
})();
