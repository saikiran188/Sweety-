const app = require('./app');
const env = require('./config/env');
const { pool } = require('./config/db');

async function startServer() {
  try {
    await pool.query('SELECT 1');
    console.log('PostgreSQL connection verified.');

    const server = app.listen(env.port, () => {
      console.log(`SWEETY server running on http://localhost:${env.port} (${env.nodeEnv})`);
    });

    const shutdown = async () => {
      console.log('Shutting down server...');
      server.close(async () => {
        await pool.end();
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (err) {
    console.error('Failed to connect to PostgreSQL:', err.message);
    process.exit(1);
  }
}

startServer();
