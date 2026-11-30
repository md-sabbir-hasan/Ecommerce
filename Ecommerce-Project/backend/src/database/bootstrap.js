// src/database/bootstrap.js — runs on server start (production):
// 1) applies pending Prisma migrations  2) creates the admin user if missing
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import bcrypt from 'bcryptjs';
import prisma from './client.js';
import logger from '../utils/logger.js';

export function runMigrations() {
  if (process.env.RUN_MIGRATIONS === 'false') return;
  logger.warn('🛠  Applying database migrations...');

  // Call the Prisma CLI directly with the current Node binary (no npx / shell)
  const require = createRequire(import.meta.url);
  const prismaCli = require.resolve('prisma/build/index.js');

  const result = spawnSync(process.execPath, [prismaCli, 'migrate', 'deploy'], {
    env: process.env,
    encoding: 'utf8',
    cwd: process.cwd(),
  });

  // Always print Prisma's own output so the real reason shows in Runtime logs
  if (result.stdout) logger.warn(`[prisma stdout]\n${result.stdout}`);
  if (result.stderr) logger.error(`[prisma stderr]\n${result.stderr}`);
  if (result.error) logger.error(`[prisma spawn error] ${result.error.message}`);

  if (result.status !== 0) {
    throw new Error(`prisma migrate deploy failed (exit code ${result.status})`);
  }
  logger.warn('✅ Migrations applied');
}

export async function ensureAdmin() {
  const email = process.env.ADMIN_DEFAULT_EMAIL;
  const password = process.env.ADMIN_DEFAULT_PASSWORD;
  if (!email || !password) return;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return;

  await prisma.user.create({
    data: {
      email,
      passwordHash: await bcrypt.hash(password, 12),
      name: 'Admin User',
      role: 'ADMIN',
      isActive: true,
    },
  });
  logger.warn(`✅ Admin user created: ${email}`);
}
