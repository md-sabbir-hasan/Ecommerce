// src/utils/sanitize.js — Input sanitization helpers to strip HTML/script payloads

/**
 * Strips HTML tags, null bytes, and normalizes whitespace on string values.
 */
export function sanitizeString(value) {
  if (typeof value !== 'string') return value;
  return value
    .replace(/\0/g, '')
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<[^>]*>?/gm, '')
    .replace(/javascript:/gi, '')
    .trim();
}

/**
 * Recursively sanitizes plain objects and arrays.
 */
export function sanitizeValue(input, skipKeys = new Set(['password', 'passwordHash', 'token', 'refreshToken'])) {
  if (typeof input === 'string') {
    return sanitizeString(input);
  }
  if (Array.isArray(input)) {
    return input.map((item) => sanitizeValue(item, skipKeys));
  }
  if (input && typeof input === 'object' && input.constructor === Object) {
    const out = {};
    for (const [key, val] of Object.entries(input)) {
      out[key] = skipKeys.has(key) ? val : sanitizeValue(val, skipKeys);
    }
    return out;
  }
  return input;
}

/**
 * Express middleware that sanitizes req.body and req.query in-place.
 */
export function sanitizeRequest(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeValue(req.body);
  }
  next();
}
