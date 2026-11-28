// src/middleware/notFoundHandler.js — 404 catcher

import { ApiResponse } from '../utils/ApiResponse.js';

export function notFoundHandler(req, res) {
  return ApiResponse.notFound(res, `Route not found: ${req.method} ${req.originalUrl}`);
}
