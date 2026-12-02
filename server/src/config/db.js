const { Pool, types } = require('pg');
const env = require('./env');

// Return PostgreSQL DATE (OID 1082) as raw 'YYYY-MM-DD' string to prevent timezone shifts
types.setTypeParser(1082, (val) => val);

const pool = new Pool({
  connectionString: env.databaseUrl,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err);
});

module.exports = {
  pool,
  query: (text, params) => pool.query(text, params),
};
