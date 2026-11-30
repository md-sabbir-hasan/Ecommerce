// src/utils/validate.js — Zod validation helper

import { AppError } from './AppError.js';

/**
 * Validates req.body (or any data) against a Zod schema.
 * Throws AppError with 400 and formatted field errors on failure.
 */
export function validate(schema, data) {
  const result = schema.safeParse(data);
  if (!result.success) {
    const issues = result.error.issues || [];
    const errors = issues.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    throw new AppError('Validation failed', 400, errors);
  }
  return result.data;
}
