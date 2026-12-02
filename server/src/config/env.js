const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const nodeEnv = process.env.NODE_ENV || 'development';
const databaseUrl =
  nodeEnv === 'test'
    ? process.env.TEST_DATABASE_URL || process.env.DATABASE_URL
    : process.env.DATABASE_URL;

const jwtSecret = process.env.JWT_SECRET;

if (!databaseUrl && nodeEnv !== 'test') {
  throw new Error('Missing required environment variable: DATABASE_URL');
}

if (!jwtSecret && nodeEnv !== 'test') {
  throw new Error('Missing required environment variable: JWT_SECRET');
}

const env = {
  nodeEnv,
  port: parseInt(process.env.PORT || '5000', 10),
  databaseUrl: databaseUrl || 'postgresql://postgres:password@localhost:5432/sweety_test_db',
  jwtSecret: jwtSecret || 'test-only-jwt-secret-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  cookieSecure: process.env.COOKIE_SECURE === 'true' || nodeEnv === 'production',
  cookieSameSite: nodeEnv === 'production' ? 'none' : 'lax',
};

module.exports = env;
