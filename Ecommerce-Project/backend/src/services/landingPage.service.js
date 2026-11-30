// src/services/landingPage.service.js — Dynamic Landing Page CMS service
import prisma from '../database/client.js';
import { AppError } from '../utils/AppError.js';

const DEFAULT_SECTION_ORDER = [
  'hero',
  'benefits',
  'features',
  'product',
  'offer',
  'reviews',
  'faq',
];

function formatProduct(product) {
  if (!product) return null;
  const price = Number(product.price);
  const discountPrice =
    product.discountPrice !== null && product.discountPrice !== undefined
      ? Number(product.discountPrice)
      : null;

  return {
    ...product,
    price,
    discountPrice,
    effectivePrice: discountPrice !== null ? discountPrice : price,
    variants: (product.variants || []).map((v) => ({
      ...v,
      priceDiff: Number(v.priceDiff || 0),
    })),
  };
}

function buildDefaultContent(product, storeSettings) {
  const lc = (product && typeof product.landingContent === 'object' && product.landingContent) || {};
  const primaryImg =
    product?.images?.find((i) => i.isPrimary)?.url || product?.images?.[0]?.url || '';

  return {
    key: 'default',
    productId: product?.id || null,
    sectionOrder: DEFAULT_SECTION_ORDER,
    heroSection: {
      visible: true,
      badge: lc.heroBadge || '100% Organic • Nationwide Cash on Delivery',
      title: lc.heroTitle || product?.name || 'Pure Organic Vitality for Everyday Energy',
      subtitle:
        lc.heroSubtitle ||
        product?.shortDescription ||
        'Crafted with lab-tested botanical extracts to support daily stamina, immunity, and restorative rest.',
      description:
        product?.description ||
        'Order directly from our official store with 100% Cash on Delivery across all 64 districts in Bangladesh.',
      bannerImage: primaryImg,
      ctaText: lc.ctaText || 'Order Now — Cash on Delivery',
    },
    productSection: {
      visible: true,
      eyebrow: 'Product Details',
      title: product?.name || 'Flagship Wellness Formula',
      subtitle: 'Sealed, authentic batch with fast nationwide delivery.',
    },
    benefits: {
      visible: true,
      eyebrow: 'Why Choose Us',
      title: 'Targeted Daily Support You Can Feel',
      subtitle: 'Designed for real everyday results with clean natural ingredients.',
      items:
        Array.isArray(lc.benefits) && lc.benefits.length > 0
          ? lc.benefits.map((b, idx) => ({
              id: `benefit-${idx + 1}`,
              title: b.title || '',
              description: b.description || '',
              icon: b.icon || 'check',
            }))
          : [
              {
                id: 'benefit-1',
                title: 'Natural Daily Energy',
                description: 'Supports steady daytime vitality without caffeine crashes.',
                icon: 'zap',
              },
              {
                id: 'benefit-2',
                title: 'Immunity & Recovery',
                description: 'Rich in antioxidants to strengthen natural defenses.',
                icon: 'shield',
              },
              {
                id: 'benefit-3',
                title: 'Heart & Metabolism',
                description: 'Promotes balanced circulation and healthy metabolism.',
                icon: 'heart',
              },
              {
                id: 'benefit-4',
                title: 'Restful Sleep',
                description: 'Helps calm stress for deeper, more restorative rest.',
                icon: 'moon',
              },
            ],
    },
    features: {
      visible: true,
      eyebrow: 'Inside Every Pack',
      title: 'Quality & Purity Without Compromise',
      subtitle: 'Every batch is carefully sourced, tested, and sealed for freshness.',
      items: [
        {
          id: 'feature-1',
          title: 'Lab-Tested Botanicals',
          description: 'Zero artificial fillers, preservatives, or synthetic stimulants.',
          image: primaryImg,
        },
        {
          id: 'feature-2',
          title: '100% Cash on Delivery',
          description: 'Inspect your sealed parcel at your doorstep before paying.',
          image: '',
        },
        {
          id: 'feature-3',
          title: 'Fast 64-District Shipping',
          description: '24–48 hours inside Dhaka and 2–4 days across Bangladesh.',
          image: '',
        },
      ],
    },
    offerSection: {
      visible: true,
      badge: 'Limited Time Combo Offer',
      title: 'Choose Your Package & Save More',
      description: 'Select a multi-pack bundle for maximum savings and priority dispatch.',
      discountText: 'Save up to 25% on Combo Packs Today',
      ctaText: 'Order Combo Now',
    },
    reviewsSection: {
      visible: true,
      eyebrow: 'Customer Feedback',
      title: 'Trusted by Customers Across Bangladesh',
      subtitle: 'Real experiences from verified Cash on Delivery buyers.',
      items:
        Array.isArray(lc.reviews) && lc.reviews.length > 0
          ? lc.reviews.map((r, idx) => ({
              id: `review-${idx + 1}`,
              name: r.name || '',
              location: r.location || '',
              rating: Number(r.rating || 5),
              comment: r.comment || '',
              verified: r.verified !== false,
              visible: r.visible !== false,
            }))
          : [
              {
                id: 'review-1',
                name: 'Tariqul Islam',
                location: 'Dhaka',
                rating: 5,
                comment: 'Delivered within 24 hours. Packaging was sealed and quality is genuine.',
                verified: true,
                visible: true,
              },
              {
                id: 'review-2',
                name: 'Nusrat Jahan',
                location: 'Chattogram',
                rating: 5,
                comment: 'Ordered the 2-pack combo for my parents. Already seeing great results.',
                verified: true,
                visible: true,
              },
            ],
    },
    faqSection: {
      visible: true,
      eyebrow: 'Common Questions',
      title: 'Frequently Asked Questions',
      subtitle: 'Everything you need to know before placing your order.',
      items:
        Array.isArray(lc.faqs) && lc.faqs.length > 0
          ? lc.faqs.map((f, idx) => ({
              id: `faq-${idx + 1}`,
              question: f.question || '',
              answer: f.answer || '',
            }))
          : [
              {
                id: 'faq-1',
                question: 'How do I pay for my order?',
                answer: '100% Cash on Delivery across Bangladesh. Pay when you receive your parcel.',
              },
              {
                id: 'faq-2',
                question: 'How long does delivery take?',
                answer: 'Inside Dhaka 24–48 hours. Outside Dhaka 2–4 business days.',
              },
            ],
    },
    footerSection: {
      visible: true,
      description:
        'Authentic natural wellness delivered directly across Bangladesh with hassle-free Cash on Delivery.',
      badgeText: '100% Cash on Delivery Available',
      phone: storeSettings?.storePhone || '',
      email: storeSettings?.storeEmail || '',
      address: storeSettings?.storeAddress || '',
      copyrightText: `© ${new Date().getFullYear()} ${storeSettings?.storeName || 'Store'}. All rights reserved.`,
    },
  };
}

async function resolveLandingProduct(productId) {
  const include = {
    images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }] },
    variants: { where: { isActive: true }, orderBy: { createdAt: 'asc' } },
  };

  if (productId) {
    const linked = await prisma.product.findFirst({
      where: { id: productId, isActive: true },
      include,
    });
    if (linked) return linked;
  }

  const featured = await prisma.product.findFirst({
    where: { isActive: true, isFeatured: true },
    orderBy: { updatedAt: 'desc' },
    include,
  });
  if (featured) return featured;

  return prisma.product.findFirst({
    where: { isActive: true },
    orderBy: { createdAt: 'desc' },
    include,
  });
}

export async function getOrCreateLandingPage() {
  let page = await prisma.landingPage.findUnique({ where: { key: 'default' } });

  if (!page) {
    const [defaultProduct, storeSettings] = await Promise.all([
      resolveLandingProduct(null),
      prisma.storeSettings.findUnique({ where: { key: 'default' } }),
    ]);

    const defaults = buildDefaultContent(defaultProduct, storeSettings);
    page = await prisma.landingPage.create({ data: defaults });
  }

  const product = await resolveLandingProduct(page.productId);

  return {
    ...page,
    // Older rows have no siteConfig (theme / header / checkout) yet; always return an object
    siteConfig: page.siteConfig ?? {},
    product: formatProduct(product),
  };
}

export async function getAdminLandingPageData() {
  const [landingPage, products] = await Promise.all([
    getOrCreateLandingPage(),
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: [{ isFeatured: 'desc' }, { updatedAt: 'desc' }],
      select: {
        id: true,
        name: true,
        slug: true,
        price: true,
        discountPrice: true,
        stock: true,
        isFeatured: true,
      },
    }),
  ]);

  return {
    landingPage,
    products: products.map((p) => ({
      ...p,
      price: Number(p.price),
      discountPrice: p.discountPrice !== null ? Number(p.discountPrice) : null,
    })),
  };
}

// ── Revision history ─────────────────────────────────────────

const SNAPSHOT_FIELDS = [
  'sectionOrder',
  'heroSection',
  'productSection',
  'benefits',
  'features',
  'offerSection',
  'reviewsSection',
  'faqSection',
  'footerSection',
  'siteConfig',
];
const MAX_REVISIONS = 30;

function pickSnapshot(page) {
  const snap = {};
  for (const f of SNAPSHOT_FIELDS) {
    snap[f] = page[f] ?? (f === 'siteConfig' ? {} : null);
  }
  return snap;
}

export async function listLandingRevisions() {
  const page = await getOrCreateLandingPage();
  return prisma.landingPageRevision.findMany({
    where: { landingPageId: page.id },
    orderBy: { createdAt: 'desc' },
    take: MAX_REVISIONS,
    select: { id: true, source: true, createdByName: true, createdAt: true },
  });
}

export async function getLandingRevision(id) {
  const page = await getOrCreateLandingPage();
  const revision = await prisma.landingPageRevision.findFirst({
    where: { id, landingPageId: page.id },
  });
  if (!revision) throw new AppError('Revision not found', 404);
  return revision;
}

export async function restoreLandingRevision(id, user) {
  const revision = await getLandingRevision(id);
  const payload = {};
  for (const f of SNAPSHOT_FIELDS) {
    if (revision.snapshot?.[f] !== undefined && revision.snapshot[f] !== null) {
      payload[f] = revision.snapshot[f];
    }
  }
  // The state being replaced is saved as a new revision, so a restore can be undone too
  return updateLandingPageData(payload, { user, source: 'restore' });
}

export async function updateLandingPageData(payload, options = {}) {
  const existing = await getOrCreateLandingPage();
  const targetProductId =
    payload.productId !== undefined ? payload.productId : existing.productId || existing.product?.id;

  if (payload.productId) {
    const exists = await prisma.product.findUnique({
      where: { id: payload.productId },
      select: { id: true },
    });
    if (!exists) {
      throw new AppError('Selected product was not found', 404);
    }
  }

  await prisma.$transaction(async (tx) => {
    const landingUpdate = {};
    const fields = [
      'productId',
      'sectionOrder',
      'heroSection',
      'productSection',
      'benefits',
      'features',
      'offerSection',
      'reviewsSection',
      'faqSection',
      'footerSection',
      'siteConfig',
    ];
    for (const f of fields) {
      if (payload[f] !== undefined) {
        landingUpdate[f] = payload[f];
      }
    }

    // Keep the previous state so the admin can go back to it
    const changed = SNAPSHOT_FIELDS.some(
      (f) =>
        landingUpdate[f] !== undefined &&
        JSON.stringify(landingUpdate[f]) !== JSON.stringify(existing[f] ?? (f === 'siteConfig' ? {} : null))
    );
    if (changed) {
      await tx.landingPageRevision.create({
        data: {
          landingPageId: existing.id,
          snapshot: pickSnapshot(existing),
          source: options.source || 'save',
          createdByName: options.user?.name ? String(options.user.name).slice(0, 120) : null,
        },
      });
      const stale = await tx.landingPageRevision.findMany({
        where: { landingPageId: existing.id },
        orderBy: { createdAt: 'desc' },
        skip: MAX_REVISIONS,
        select: { id: true },
      });
      if (stale.length > 0) {
        await tx.landingPageRevision.deleteMany({ where: { id: { in: stale.map((r) => r.id) } } });
      }
    }

    await tx.landingPage.update({
      where: { id: existing.id },
      data: landingUpdate,
    });

    if (payload.productUpdate && targetProductId) {
      await tx.product.update({
        where: { id: targetProductId },
        data: {
          name: payload.productUpdate.name,
          shortDescription: payload.productUpdate.shortDescription ?? null,
          description: payload.productUpdate.description ?? null,
          price: payload.productUpdate.price,
          discountPrice: payload.productUpdate.discountPrice ?? null,
        },
      });
    }
  });

  return getAdminLandingPageData();
}
