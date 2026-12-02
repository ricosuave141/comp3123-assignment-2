const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

function notFound(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

// Centralized JSON errors. Never leaks stack traces to the client.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, _next) {
  let status = err.status || 500;
  let message = err.message || 'Internal server error';
  let errors = err.errors;

  if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid id format';
  } else if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyPattern || {}).filter((k) => k !== 'owner')[0] || 'field';
    message = `An entry with this ${field} already exists`;
  } else if (err.name === 'ValidationError') {
    status = 400;
    message = 'Validation failed';
    errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Malformed JSON body';
  }

  if (status >= 500) {
    logger.error('Unhandled error', { method: req.method, path: req.originalUrl, error: err.message });
    message = 'Internal server error';
  }

  res.status(status).json({ status: false, message, ...(errors ? { errors } : {}) });
}

module.exports = { notFound, errorHandler };
