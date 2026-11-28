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
      storeName: 'NutrioLife Wellness',
      storePhone: '01700000000',
      storeEmail: 'support@nutriolife.local',
      storeAddress: 'House 12, Road 4, Dhanmondi, Dhaka 1209, Bangladesh',
      whatsappNumber: '01700000000',
      announcementText: 'Cash on Delivery Nationwide • Up to 30% Off Combo Packs Today',
      insideDhakaCharge: 60,
      outsideDhakaCharge: 120,
      freeDeliveryMinOrder: 2500,
      currency: 'BDT',
      isActive: true,
    },
  });
  logger.info(`✅ Store settings ready: Inside Dhaka ${settings.insideDhakaCharge}, Outside Dhaka ${settings.outsideDhakaCharge}`);

  // 3. Categories
  const wellness = await prisma.category.upsert({
    where: { slug: 'health-wellness' },
    update: {},
    create: {
      name: 'Health & Wellness',
      slug: 'health-wellness',
      description: 'Natural organic wellness supplements and daily nutrition',
      sortOrder: 0,
      isActive: true,
    },
  });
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

  // 4. Flagship Single-Product Landing Product (inspired by nutriolifebd.com)
  const flagshipLandingContent = {
    heroBadge: '100% Pure & Lab-Tested Organic Formula',
    heroTitle: 'Daily Vitality, Gut Balance & Natural Energy — Without Harsh Chemicals',
    heroSubtitle:
      'Formulated with standardized botanical superfoods, black seed extract, ashwagandha, and prebiotic fiber to support immunity, digestion, and restorative sleep every day.',
    ctaText: 'Order Now — Pay Cash on Delivery',
    trustBadges: [
      { title: '100% Natural', subtitle: 'Zero artificial preservatives' },
      { title: 'Lab Verified', subtitle: 'Quality tested batch purity' },
      { title: 'Cash on Delivery', subtitle: 'Pay after receiving parcel' },
      { title: '24-72h Delivery', subtitle: 'All 64 districts in BD' },
    ],
    benefits: [
      {
        title: 'Sustained Natural Energy',
        description: 'Supports cellular vitality and reduces midday fatigue without caffeine crashes.',
        icon: 'zap',
      },
      {
        title: 'Digestive & Gut Harmony',
        description: 'Prebiotic botanicals soothe bloating and promote healthy nutrient absorption.',
        icon: 'heart',
      },
      {
        title: 'Stronger Daily Immunity',
        description: 'Antioxidant-rich superfoods help fortify your natural seasonal defenses.',
        icon: 'shield',
      },
      {
        title: 'Calm Focus & Better Sleep',
        description: 'Adaptogenic herbs help balance cortisol for clearer focus and restful nights.',
        icon: 'moon',
      },
    ],
    ingredients: [
      {
        name: 'Organic Black Seed (Kalojira)',
        amount: '450 mg',
        benefit: 'Rich in thymoquinone for immune resilience and metabolic balance.',
      },
      {
        name: 'KSM-66 Ashwagandha Root',
        amount: '300 mg',
        benefit: 'Clinically studied adaptogen to reduce daily stress and boost stamina.',
      },
      {
        name: 'Moringa & Spirulina Blend',
        amount: '500 mg',
        benefit: 'Plant-based micronutrients, iron, and chlorophyll for daily nourishment.',
      },
      {
        name: 'Ginger & Turmeric Curcumin',
        amount: '250 mg',
        benefit: 'Supports joint comfort, healthy digestion, and natural anti-inflammatory response.',
      },
    ],
    usageSteps: [
      { step: '01', title: 'Measure 1 Scoop (5g)', detail: 'Use the included measuring scoop each morning.' },
      { step: '02', title: 'Mix in Warm Water or Milk', detail: 'Stir well for 10 seconds until smooth.' },
      { step: '03', title: 'Enjoy After Breakfast', detail: 'Take consistently for 30 days for best results.' },
    ],
    reviews: [
      {
        name: 'Tanvir Ahmed',
        location: 'Dhanmondi, Dhaka',
        rating: 5,
        comment: 'Within two weeks my morning energy improved noticeably and bloating is completely gone. Authentic packaging and fast COD delivery.',
        verified: true,
      },
      {
        name: 'Nusrat Jahan',
        location: 'Uttara, Dhaka',
        rating: 5,
        comment: 'Ordered the 2-jar combo for my parents and myself. Very gentle on the stomach and tastes pleasant with warm water.',
        verified: true,
      },
      {
        name: 'Mahmudul Hasan',
        location: 'Chattogram',
        rating: 5,
        comment: 'Received in 48 hours via courier. Checked seal and batch code before paying cash on delivery. Recommended!',
        verified: true,
      },
    ],
    faqs: [
      {
        question: 'How long does one jar last?',
        answer: 'Each 150g jar provides 30 daily servings (one full month supply when taken once daily).',
      },
      {
        question: 'Are there any side effects or added sugar?',
        answer: 'No. It contains zero refined sugar, zero artificial colors, and zero chemical preservatives—only food-grade botanical extracts.',
      },
      {
        question: 'How do I pay and how fast is delivery?',
        answer: 'We offer 100% Cash on Delivery across Bangladesh. Delivery takes 24–48 hours inside Dhaka and 48–72 hours outside Dhaka.',
      },
      {
        question: 'Can I inspect the parcel before paying?',
        answer: 'Yes, you can verify the sealed outer packaging and order invoice upon delivery.',
      },
    ],
  };

  const existingFlagship = await prisma.product.findUnique({
    where: { slug: 'nutriolife-organic-vitality-blend' },
  });

  if (!existingFlagship) {
    const flagship = await prisma.product.create({
      data: {
        name: 'NutrioLife Organic Vitality Blend',
        slug: 'nutriolife-organic-vitality-blend',
        sku: 'NL-VITAL-01',
        shortDescription: '30-Day Premium Botanical Superfood Formula for Energy, Gut Health & Immunity (150g)',
        description:
          'NutrioLife Organic Vitality Blend combines time-tested herbal adaptogens and nutrient-dense greens in a clean daily formula crafted for modern Bangladeshi lifestyles. Carefully processed to preserve natural bio-actives without fillers.',
        price: 1650,
        discountPrice: 1290,
        stock: 150,
        isActive: true,
        isFeatured: true,
        categoryId: wellness.id,
        landingContent: flagshipLandingContent,
        images: {
          create: [
            {
              url: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=900&q=80',
              altText: 'NutrioLife Organic Vitality Blend Jar',
              isPrimary: true,
              sortOrder: 0,
            },
            {
              url: 'https://images.unsplash.com/photo-1512069772995-ec65ed45afd6?auto=format&fit=crop&w=900&q=80',
              altText: 'Natural Herbal Superfood Ingredients',
              isPrimary: false,
              sortOrder: 1,
            },
            {
              url: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=900&q=80',
              altText: 'Fresh Organic Greens & Botanicals',
              isPrimary: false,
              sortOrder: 2,
            },
          ],
        },
        variants: {
          create: [
            { sku: 'NL-VITAL-1PK', name: 'Package', value: '1 Jar (30 Days Supply)', stock: 60, priceDiff: 0 },
            { sku: 'NL-VITAL-2PK', name: 'Package', value: '2 Jars Combo (Save ৳380)', stock: 50, priceDiff: 910 },
            { sku: 'NL-VITAL-3PK', name: 'Package', value: '3 Jars Family Pack (Best Value)', stock: 40, priceDiff: 1700 },
          ],
        },
      },
      include: { variants: true },
    });

    await prisma.inventory.createMany({
      data: [
        { productId: flagship.id, variantId: null, quantity: 150, lowStockThreshold: 10 },
        ...flagship.variants.map((v) => ({
          productId: flagship.id,
          variantId: v.id,
          quantity: v.stock,
          lowStockThreshold: 5,
        })),
      ],
    });
  }

  // 5. Existing demo products (only if not already created)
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
