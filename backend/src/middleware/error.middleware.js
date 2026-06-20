const APIError = require('../utils/APIError');

const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;
  
  // Log developer errors
  console.error(err);

  // Mongoose Bad ObjectId (Cast Error)
  if (err.name === 'CastError') {
    const message = `Resource not found with id of ${err.value}`;
    error = new APIError(404, message);
  }

  // Mongoose Duplicate Key Error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const message = `Duplicate field value entered: '${field}'. Please use another value.`;
    error = new APIError(400, message);
  }

  // Mongoose ValidationError
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map((val) => val.message);
    error = new APIError(400, 'Validation Error', message);
  }

  // JWT Errors
  if (err.name === 'JsonWebTokenError') {
    error = new APIError(401, 'Invalid session token. Please sign in again.');
  }

  if (err.name === 'TokenExpiredError') {
    error = new APIError(401, 'Session token expired. Please sign in again.');
  }

  const statusCode = error.statusCode || 500;
  const message = error.message || 'Internal Server Error';

  res.status(statusCode).json({
    success: false,
    message,
    errors: error.errors || [],
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
};

module.exports = errorHandler;
