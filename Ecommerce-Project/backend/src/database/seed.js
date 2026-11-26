// src/database/seed.js — Demo data seeding script
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import prisma from './client.js';
import logger from '../utils/logger.js';

async function main() {
  logger.info('🌱 Starting database seed...');

  // Create default admin user
  const hashedPassword = await bcrypt.hash(
    process.env.ADMIN_DEFAULT_PASSWORD || 'Admin@123',
    12
  );

  const admin = await prisma.user.upsert({
    where: { email: process.env.ADMIN_DEFAULT_EMAIL || 'admin@example.com' },
    update: {},
    create: {
      email: process.env.ADMIN_DEFAULT_EMAIL || 'admin@example.com',
      passwordHash: hashedPassword,
      name: 'Admin User',
      role: 'ADMIN',
      isActive: true,
    },
  });

  logger.info(`✅ Admin user ready: ${admin.email}`);
  logger.info('✅ Seed completed successfully');
}

main()
  .catch((error) => {
    logger.error('❌ Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
