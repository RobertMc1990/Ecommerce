const { Pool } = require('pg');
const { DB } = require('../config');

const poolConfig = DB.CONNECTION_STRING
  ? { connectionString: DB.CONNECTION_STRING, ssl: { rejectUnauthorized: false } }
  : {
      host: DB.PGHOST,
      user: DB.PGUSER,
      database: DB.PGDATABASE,
      password: DB.PGPASSWORD,
      port: DB.PGPORT,
      ssl: DB.SSL ? { rejectUnauthorized: false } : false
    };

const pool = new Pool(poolConfig);

pool.on('error', (err) => {
  console.error('Unexpected error on idle Postgres client', err);
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  poolConfig,
  pool
};
