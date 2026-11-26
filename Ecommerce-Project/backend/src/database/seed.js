// src/database/seed.js — Demo data seeding script
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import prisma from './client.js';
import logger from '../utils/logger.js';

async function main() {
  logger.info('🌱 Starting database seed...');

  // 1. Default admin user (preserve existing if present)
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

  // 2. Default store settings
  const settings = await prisma.storeSettings.upsert({
    where: { key: 'default' },
    update: {},
    create: {
      key: 'default',
      storeName: 'Demo E-commerce Store',
      storePhone: '01700000000',
      storeEmail: 'support@example.com',
      storeAddress: 'Dhaka, Bangladesh',
      insideDhakaCharge: 60,
      outsideDhakaCharge: 120,
      currency: 'BDT',
      isActive: true,
    },
  });
  logger.info(`✅ Store settings ready: Inside Dhaka ${settings.insideDhakaCharge}, Outside Dhaka ${settings.outsideDhakaCharge}`);

  // 3. Demo categories
  const electronics = await prisma.category.upsert({
    where: { slug: 'electronics' },
    update: {},
    create: {
      name: 'Electronics',
      slug: 'electronics',
      description: 'Demo electronic gadgets and accessories',
      sortOrder: 1,
      isActive: true,
    },
  });

  const fashion = await prisma.category.upsert({
    where: { slug: 'fashion' },
    update: {},
    create: {
      name: 'Fashion',
      slug: 'fashion',
      description: 'Demo apparel and lifestyle items',
      sortOrder: 2,
      isActive: true,
    },
  });

  // 4. Demo products (only if not already created)
  const existingProduct = await prisma.product.findUnique({
    where: { slug: 'demo-wireless-earbuds' },
  });

  if (!existingProduct) {
    const p1 = await prisma.product.create({
      data: {
        name: 'Demo Wireless Earbuds',
        slug: 'demo-wireless-earbuds',
        sku: 'DEMO-EAR-001',
        shortDescription: 'Compact wireless earbuds with charging case',
        description: 'Demo product description for wireless earbuds with clear sound and long battery life.',
        price: 1800,
        discountPrice: 1490,
        stock: 50,
        isActive: true,
        isFeatured: true,
        categoryId: electronics.id,
        images: {
          create: [
            {
              url: 'https://placehold.co/600x600?text=Demo+Earbuds+1',
              altText: 'Demo Wireless Earbuds Front',
              isPrimary: true,
              sortOrder: 0,
            },
            {
              url: 'https://placehold.co/600x600?text=Demo+Earbuds+2',
              altText: 'Demo Wireless Earbuds Case',
              isPrimary: false,
              sortOrder: 1,
            },
          ],
        },
        variants: {
          create: [
            { sku: 'DEMO-EAR-001-BLK', name: 'Color', value: 'Black', stock: 30, priceDiff: 0 },
            { sku: 'DEMO-EAR-001-WHT', name: 'Color', value: 'White', stock: 20, priceDiff: 50 },
          ],
        },
      },
      include: { variants: true },
    });

    await prisma.inventory.createMany({
      data: [
        { productId: p1.id, variantId: null, quantity: 50, lowStockThreshold: 5 },
        ...p1.variants.map((v) => ({
          productId: p1.id,
          variantId: v.id,
          quantity: v.stock,
          lowStockThreshold: 5,
        })),
      ],
    });
  }

  const existingProduct2 = await prisma.product.findUnique({
    where: { slug: 'demo-cotton-polo-shirt' },
  });

  if (!existingProduct2) {
    const p2 = await prisma.product.create({
      data: {
        name: 'Demo Cotton Polo Shirt',
        slug: 'demo-cotton-polo-shirt',
        sku: 'DEMO-POLO-001',
        shortDescription: 'Breathable 100% cotton polo shirt',
        description: 'Demo product description for comfortable everyday cotton polo shirt.',
        price: 950,
        discountPrice: 790,
        stock: 40,
        isActive: true,
        isFeatured: false,
        categoryId: fashion.id,
        images: {
          create: [
            {
              url: 'https://placehold.co/600x600?text=Demo+Polo+Shirt',
              altText: 'Demo Cotton Polo Shirt',
              isPrimary: true,
              sortOrder: 0,
            },
          ],
        },
        variants: {
          create: [
            { sku: 'DEMO-POLO-001-M', name: 'Size', value: 'M', stock: 20, priceDiff: 0 },
            { sku: 'DEMO-POLO-001-L', name: 'Size', value: 'L', stock: 20, priceDiff: 0 },
          ],
        },
      },
      include: { variants: true },
    });

    await prisma.inventory.createMany({
      data: [
        { productId: p2.id, variantId: null, quantity: 40, lowStockThreshold: 5 },
        ...p2.variants.map((v) => ({
          productId: p2.id,
          variantId: v.id,
          quantity: v.stock,
          lowStockThreshold: 5,
        })),
      ],
    });
  }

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
