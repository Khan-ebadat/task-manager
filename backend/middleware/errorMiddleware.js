export class AppError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export const notFound = (req, res, next) => {
  next(new AppError(`Route not found: ${req.originalUrl}`, 404));
};

export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let details = err.details || null;

  // Mongoose bad ObjectId
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 400;
    message = 'Invalid task ID format';
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
    details = Object.values(err.errors).map((e) => e.message);
  }

  // Mongoose duplicate key (e.g. email already registered)
  if (err.code === 11000) {
    statusCode = 409;
    message = 'An account with that email already exists';
    details = ['Email is already registered'];
  }

  // Malformed JSON
  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON payload';
  }

  const response = {
    success: false,
    message,
  };

  if (details) response.details = details;

  if (process.env.NODE_ENV !== 'production' && statusCode === 500 && !err.isOperational) {
    response.stack = err.stack;
  }

  if (process.env.NODE_ENV !== 'test') {
    // Log server-side for debugging (no stack traces sent to clients in production)
    if (statusCode >= 500) {
      console.error(err);
    }
  }

  res.status(statusCode).json(response);
};
