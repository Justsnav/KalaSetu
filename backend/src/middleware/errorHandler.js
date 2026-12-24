const env = require('../config/env');

// Mistakes in the request, which would otherwise be reported as server crashes
function requestError(err) {
  if (err.name === 'TokenExpiredError') return [401, 'Your session has expired. Please log in again.'];
  if (err.name === 'JsonWebTokenError') return [401, 'Not authorized, invalid token'];
  if (err.name === 'ValidationError') return [400, Object.values(err.errors).map((e) => e.message).join(' ')];
  if (err.name === 'CastError') {
    return err.path === '_id' ? [404, 'Not found'] : [400, `Invalid value for ${err.path}`];
  }
  if (err.code === 11000) return [409, 'This already exists.'];
  return null;
}

function errorHandler(err, req, res, next) {
  const [statusCode, message] = requestError(err) || [
    err.statusCode && err.statusCode >= 400 ? err.statusCode : 500,
    err.message,
  ];

  // Crash details stay in the server log, never in a live visitor's browser
  const hideDetails = statusCode >= 500 && env.nodeEnv === 'production';

  const response = {
    success: false,
    message: (!hideDetails && message) || 'Internal server error',
    ...(err.details ? { details: err.details } : {}),
  };

  if (env.nodeEnv === 'development') {
    response.stack = err.stack;
  }

  if (statusCode >= 500) {
    console.error(err);
  }

  res.status(statusCode).json(response);
}

module.exports = errorHandler;