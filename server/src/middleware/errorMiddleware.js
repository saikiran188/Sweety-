const env = require('../config/env');
const { sendError } = require('../utils/response');

function notFoundHandler(req, res) {
  return sendError(res, {
    statusCode: 404,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err.isOperational) {
    return sendError(res, {
      statusCode: err.statusCode,
      message: err.message,
      errors: err.errors || [],
    });
  }

  // Handle PostgreSQL unique violation / check constraint safely
  if (err.code === '23505') {
    return sendError(res, {
      statusCode: 409,
      message: 'A duplicate record already exists.',
    });
  }

  if (err.code === '23514') {
    return sendError(res, {
      statusCode: 400,
      message: 'Submitted data violates database constraints.',
    });
  }

  if (err.code === '22P02') {
    return sendError(res, {
      statusCode: 400,
      message: 'Invalid identifier format.',
    });
  }

  if (env.nodeEnv !== 'test') {
    console.error('Unhandled error:', err);
  }

  return sendError(res, {
    statusCode: 500,
    message: 'An unexpected error occurred. Please try again later.',
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
