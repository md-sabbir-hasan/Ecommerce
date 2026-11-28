// src/database/client.js — Prisma client singleton (Prisma 7 + MySQL/MariaDB driver adapter)
import { PrismaClient } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import logger from '../utils/logger.js';

/**
 * Build the adapter config from DATABASE_URL
 * (mysql://USER:PASSWORD@HOST:3306/DATABASE). The password is URL-decoded,
 * so special characters like @ # / must be percent-encoded in the URL.
 */
function buildAdapterConfig() {
  const raw = process.env.DATABASE_URL;
  if (!raw) throw new Error('DATABASE_URL is not set');

  let url;
  try {
    url = new URL(raw);
  } catch {
    throw new Error('DATABASE_URL is not a valid URL (expected mysql://USER:PASSWORD@HOST:3306/DATABASE)');
  }

  return {
    host: url.hostname,
    port: url.port ? Number(url.port) : 3306,
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: decodeURIComponent(url.pathname.replace(/^\//, '')),
    connectionLimit: Number(process.env.DB_POOL_SIZE) || 5,
    connectTimeout: 10000,
    acquireTimeout: 10000,
  };
}

const adapter = new PrismaMariaDb(buildAdapterConfig());

const prisma = new PrismaClient({
  adapter,
  log:
    process.env.NODE_ENV === 'development'
      ? ['query', 'info', 'warn', 'error']
      : ['warn', 'error'],
});

export async function connectDatabase() {
  try {
    await prisma.$connect();
    logger.info('✅ Database connected successfully');
  } catch (error) {
    logger.error('❌ Database connection failed:', error.message);
    throw error;
  }
}

export async function disconnectDatabase() {
  await prisma.$disconnect();
  logger.info('Database disconnected');
}

export default prisma;
