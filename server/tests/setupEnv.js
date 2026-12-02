process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'sweety-test-secret-key';
process.env.TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ||
  'postgresql://postgres:password@localhost:5432/sweety_test_db';
process.env.COOKIE_SECURE = 'false';
