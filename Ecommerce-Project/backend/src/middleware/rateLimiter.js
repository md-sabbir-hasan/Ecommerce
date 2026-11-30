// src/middleware/rateLimiter.js — API rate limiting
import rateLimit, { ipKeyGenerator } from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import logger from '../utils/logger.js';

const windowMs = Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000;
const max = Number(process.env.RATE_LIMIT_MAX_REQUESTS) || 100;

/**
 * Shared 429 handler that logs the exact limiter responsible and exposes
 * a diagnostic header so 429 responses can be traced immediately.
 */
function createRateLimitHandler(limiterName, message) {
  return (req, res, _next, options) => {
    logger.warn(
      `[RATE_LIMIT_429] limiter=${limiterName} method=${req.method} url=${req.originalUrl} ip=${req.ip} xff=${req.headers['x-forwarded-for'] || 'none'} userId=${req.user?.id || 'anon'} role=${req.user?.role || 'none'} limit=${options.limit} current=${req.rateLimit?.current ?? 'n/a'} remaining=${req.rateLimit?.remaining ?? 'n/a'}`
    );
    res.setHeader('X-RateLimit-Source', limiterName);
    res.status(options.statusCode).json({
      success: false,
      message,
    });
  };
}

/**
 * Only skip the global public apiLimiter for authenticated ADMIN/STAFF GET
 * requests, which are instead governed by `adminReadLimiter` after `authenticate`.
 */
function isAuthenticatedAdminRead(req) {
  if (req.method !== 'GET') return false;
  const authHeader = req.headers.authorization;
  const match = typeof authHeader === 'string' ? /^Bearer\s+(.+)$/i.exec(authHeader) : null;
  if (!match) {
    if (req.originalUrl?.includes('/incomplete-orders')) {
      logger.info(`[RATE_LIMIT_TRACE] limiter=apiLimiter skipped=false reason=no_bearer_token url=${req.originalUrl} ip=${req.ip}`);
    }
    return false;
  }

  try {
    const decoded = jwt.verify(match[1], process.env.JWT_SECRET);
    const isAdminOrStaff = ['ADMIN', 'STAFF'].includes(decoded?.role);
    if (req.originalUrl?.includes('/incomplete-orders')) {
      logger.info(
        `[RATE_LIMIT_TRACE] limiter=apiLimiter skipped=${isAdminOrStaff} role=${decoded?.role || 'none'} sub=${decoded?.sub || 'none'} url=${req.originalUrl} ip=${req.ip}`
      );
    }
    return isAdminOrStaff;
  } catch (err) {
    if (req.originalUrl?.includes('/incomplete-orders')) {
      logger.info(
        `[RATE_LIMIT_TRACE] limiter=apiLimiter skipped=false reason=${err.name} url=${req.originalUrl} ip=${req.ip}`
      );
    }
    return false;
  }
}

export const apiLimiter = rateLimit({
  windowMs,
  max,
  standardHeaders: true,
  legacyHeaders: false,
  skip: isAuthenticatedAdminRead,
  handler: createRateLimitHandler('apiLimiter', 'Too many requests, please try again later.'),
});

const adminReadRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.ADMIN_READ_RATE_LIMIT_MAX) || 600,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => (req.user?.id ? `admin:${req.user.id}` : ipKeyGenerator(req.ip)),
  handler: createRateLimitHandler(
    'adminReadLimiter',
    'Too many admin requests. Please wait a moment and try again.'
  ),
});

export function adminReadLimiter(req, res, next) {
  return adminReadRateLimit(req, res, (err) => {
    if (!err && req.originalUrl?.includes('/incomplete-orders')) {
      logger.info(
        `[RATE_LIMIT_TRACE] limiter=adminReadLimiter passed=true userId=${req.user?.id || 'none'} role=${req.user?.role || 'none'} limit=${req.rateLimit?.limit ?? 'n/a'} remaining=${req.rateLimit?.remaining ?? 'n/a'} url=${req.originalUrl}`
      );
    }
    next(err);
  });
}

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: createRateLimitHandler(
    'authLimiter',
    'Too many authentication attempts, please try again later.'
  ),
});

export const trackingLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.TRACKING_RATE_LIMIT_MAX) || 15,
  standardHeaders: true,
  legacyHeaders: false,
  handler: createRateLimitHandler(
    'trackingLimiter',
    'Too many order tracking requests, please try again later.'
  ),
});

export const orderLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.ORDER_RATE_LIMIT_MAX) || 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: createRateLimitHandler(
    'orderLimiter',
    'Too many order attempts from this network. Please wait a few minutes or call support.'
  ),
});

export const incompleteOrderLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  handler: createRateLimitHandler('incompleteOrderLimiter', 'Too many draft updates.'),
});

export const aiLandingLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.AI_RATE_LIMIT_MAX) || 20,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => (req.user?.id ? `ai:${req.user.id}` : ipKeyGenerator(req.ip)),
  handler: createRateLimitHandler(
    'aiLandingLimiter',
    'Too many AI generation requests. Please wait a few minutes and try again.'
  ),
});
