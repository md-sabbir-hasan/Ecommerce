// src/middleware/errorHandler.js — Global error handler

import logger from '../utils/logger.js';

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const isProduction = process.env.NODE_ENV === 'production';

  // Log unexpected server errors
  if (statusCode >= 500) {
    logger.error(`[${req.method}] ${req.originalUrl} → ${statusCode}`, err);
  }

  const payload = {
    success: false,
    message: isProduction && statusCode >= 500 ? 'Internal server error' : err.message,
  };

  if (err.errors) {
    payload.errors = err.errors;
  }

  // Include stack trace in development only
  if (!isProduction && statusCode >= 500) {
    payload.stack = err.stack;
  }

  return res.status(statusCode).json(payload);
}
