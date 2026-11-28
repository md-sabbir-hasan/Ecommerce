// src/utils/AppError.js — Custom application error class

export class AppError extends Error {
  constructor(message, statusCode = 500, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true; // Distinguish known errors from programming bugs
    this.errors = errors;
    Error.captureStackTrace(this, this.constructor);
  }
}
