// src/utils/logger.js — Centralised console logger
// A lightweight wrapper; swap for Winston/Pino in production as needed.

const levels = { error: 0, warn: 1, info: 2, debug: 3 };
const currentLevel = process.env.LOG_LEVEL || (process.env.NODE_ENV === 'production' ? 'warn' : 'info');

function timestamp() {
  return new Date().toISOString();
}

function log(level, ...args) {
  if (levels[level] <= levels[currentLevel]) {
    const prefix = `[${timestamp()}] [${level.toUpperCase()}]`;
    if (level === 'error') {
      console.error(prefix, ...args);
    } else if (level === 'warn') {
      console.warn(prefix, ...args);
    } else {
      console.log(prefix, ...args);
    }
  }
}

const logger = {
  error: (...args) => log('error', ...args),
  warn: (...args) => log('warn', ...args),
  info: (...args) => log('info', ...args),
  debug: (...args) => log('debug', ...args),
};

export default logger;
