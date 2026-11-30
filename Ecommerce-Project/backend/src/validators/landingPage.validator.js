// src/validators/landingPage.validator.js
// NOTE: Zod strips unknown keys, so every field the admin can edit MUST be listed here.
// Schema v2 adds: `sections` array for unlimited dynamic section engine.
// All existing v1 flat fields are preserved for full backward compatibility.
import { z } from 'zod';

// ── All recognized section type IDs (v1 built-ins + v2 engine types) ─────────
export const VALID_SECTIONS = [
  // v1 built-in sections (ID = type)
  'hero',
  'benefits',
  'features',
  'product',
  'offer',
  'reviews',
  'faq',
  // v2 engine section types (used in `sections[].type`)
  'hero-split',
  'hero-centered',
  'hero-image-background',
  'product-showcase',
  'image-gallery',
  'image-text',
  'banner',
  'text',
  'video',
  'comparison',
  'pricing',
  'statistics',
  'testimonials',
  'how-it-works',
  'countdown',
  'trust-badges',
  'logo-cloud',
  'call-to-action',
  'custom-grid',
];

// ── Reusable primitives ──────────────────────────────────────────────────────

const imageStringSchema = z
  .string()
  .trim()
  .refine(
    (val) =>
      val === '' ||
      val.startsWith('/uploads/') ||
      val.startsWith('http://') ||
      val.startsWith('https://'),
    { message: 'Image must be an /uploads/ path or valid http(s) URL' }
  );

// '' means "use the built-in design colour"
const colorSchema = z
  .string()
  .trim()
  .refine(
    (val) => val === '' || /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(val),
    { message: 'Color must be a hex value like #0f766e' }
  );

// Internal links (/, /#faq, #faq), external links, tel: and mailto:
const hrefSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (val) => val === '' || /^(\/(?!\/)|#|https?:\/\/|tel:|mailto:)/i.test(val),
    { message: 'Link must start with /, #, http(s)://, tel: or mailto:' }
  );

// Pixel size. '' / null / missing → null, which means "use the built-in size"
const pxSchema = (min, max) =>
  z
    .preprocess(
      (v) => (v === '' || v === undefined ? null : v),
      z.coerce.number().int().min(min).max(max).nullable()
    )
    .default(null);

const weightSchema = z
  .enum(['', 'normal', 'medium', 'semibold', 'bold', 'extrabold', 'black'])
  .default('');
const alignSchema = z.enum(['', 'left', 'center', 'right']).default('');
const widthSchema = z.enum(['', 'narrow', 'normal', 'wide', 'full']).default('');

const columnsSchema = (fallback) => z.coerce.number().int().min(1).max(4).default(fallback);

// ── Common style block (every section can have one) ──────────────────────────

export const sectionStyleSchema = z.object({
  bgColor: colorSchema.default(''),
  bgImage: imageStringSchema.default(''),
  bgOverlay: z.coerce.number().min(0).max(100).default(0), // % dark overlay on bgImage
  textColor: colorSchema.default(''),
  headingColor: colorSchema.default(''),
  accentColor: colorSchema.default(''), // buttons, eyebrow, highlights
  cardBgColor: colorSchema.default(''),
  cardTextColor: colorSchema.default(''),
  align: alignSchema,
  maxWidth: widthSchema,
  paddingY: pxSchema(0, 240),
  eyebrowSize: pxSchema(8, 40),
  titleSize: pxSchema(14, 120),
  subtitleSize: pxSchema(10, 60),
  bodySize: pxSchema(10, 40),
  titleWeight: weightSchema,
});

// ── v1 Item schemas ──────────────────────────────────────────────────────────

const benefitItemSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(1, 'Benefit title is required').max(150),
  description: z.string().trim().min(1, 'Benefit description is required').max(500),
  icon: z.string().trim().max(40).optional().default('check'),
  image: imageStringSchema.optional().default(''),
});

const featureItemSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(1, 'Feature title is required').max(150),
  description: z.string().trim().min(1, 'Feature description is required').max(600),
  image: imageStringSchema.optional().default(''),
});

const reviewItemSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, 'Reviewer name is required').max(100),
  location: z.string().trim().max(100).optional().default(''),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  comment: z.string().trim().min(1, 'Review comment is required').max(800),
  avatar: imageStringSchema.optional().default(''),
  verified: z.boolean().optional().default(true),
  visible: z.boolean().optional().default(true),
});

const faqItemSchema = z.object({
  id: z.string().optional(),
  question: z.string().trim().min(1, 'FAQ question is required').max(300),
  answer: z.string().trim().min(1, 'FAQ answer is required').max(1500),
});

const linkItemSchema = z.object({
  id: z.string().optional(),
  label: z.string().trim().min(1, 'Link label is required').max(60),
  href: hrefSchema,
  visible: z.boolean().optional().default(true),
});

const socialItemSchema = z.object({
  id: z.string().optional(),
  platform: z.enum([
    'facebook',
    'instagram',
    'youtube',
    'tiktok',
    'whatsapp',
    'messenger',
    'telegram',
    'twitter',
    'linkedin',
  ]),
  url: hrefSchema.refine((v) => v !== '', { message: 'Social link URL is required' }),
});

// ── Site-wide config (theme + header + checkout) ─────────────────────────────

const themeSchema = z.object({
  primaryColor: colorSchema.default(''),
  primaryHoverColor: colorSchema.default(''),
  accentColor: colorSchema.default(''),
  pageBgColor: colorSchema.default(''),
  textColor: colorSchema.default(''),
  fontFamily: z
    .enum([
      '',
      'inter',
      'poppins',
      'roboto',
      'hind-siliguri',
      'noto-sans-bengali',
      'tiro-bangla',
      'playfair-display',
    ])
    .default(''),
  baseFontSize: pxSchema(12, 22),
  radius: z.enum(['', 'none', 'sm', 'md', 'lg', 'xl', '2xl', 'full']).default(''),
  containerWidth: widthSchema,
});

const headerSchema = z.object({
  visible: z.boolean().default(true),
  sticky: z.boolean().default(true),
  height: pxSchema(40, 140),
  bgColor: colorSchema.default(''),
  textColor: colorSchema.default(''),
  logoType: z.enum(['icon', 'image', 'text']).default('icon'),
  logoImage: imageStringSchema.default(''),
  logoText: z.string().trim().max(80).default(''),
  logoHeight: pxSchema(16, 120),
  showStoreName: z.boolean().default(true),
  navSize: pxSchema(10, 28),
  navWeight: weightSchema,
  nav: z.array(linkItemSchema).max(10).default([]),
  showTrackOrder: z.boolean().default(true),
  trackOrderLabel: z.string().trim().max(40).default(''),
  showPhone: z.boolean().default(true),
  cta: z
    .object({
      visible: z.boolean().default(true),
      text: z.string().trim().max(40).default(''),
      href: hrefSchema.default(''),
      bgColor: colorSchema.default(''),
      textColor: colorSchema.default(''),
    })
    .optional(),
  announcement: z
    .object({
      visible: z.boolean().default(true),
      text: z.string().trim().max(300).default(''), // empty → fall back to Store Settings text
      href: hrefSchema.default(''),
      bgColor: colorSchema.default(''),
      textColor: colorSchema.default(''),
      size: pxSchema(10, 24),
    })
    .optional(),
});

const checkoutSchema = z.object({
  eyebrow: z.string().trim().max(120).default(''),
  title: z.string().trim().max(200).default(''),
  subtitle: z.string().trim().max(400).default(''),
  deliveryTitle: z.string().trim().max(100).default(''),
  summaryTitle: z.string().trim().max(100).default(''),
  codNote: z.string().trim().max(300).default(''),
  buttonText: z.string().trim().max(60).default(''),
  style: sectionStyleSchema.optional(),
});

// Custom blocks the admin adds themselves (text / image / banner). Their ids also appear in sectionOrder.
export const CUSTOM_SECTION_ID = /^custom-[a-z0-9]{4,16}$/;
// v2 engine section IDs (uuid-based, used in sections[].id and in sectionOrder)
export const ENGINE_SECTION_ID = /^sec-[a-z0-9]{4,20}$/;

const customSectionSchema = z.object({
  id: z.string().regex(CUSTOM_SECTION_ID, 'Invalid custom section id'),
  type: z.enum(['text', 'image', 'banner']),
  name: z.string().trim().max(80).default(''), // admin-only label
  visible: z.boolean().default(true),
  eyebrow: z.string().trim().max(120).default(''),
  title: z.string().trim().max(250).default(''),
  subtitle: z.string().trim().max(500).default(''),
  body: z.string().trim().max(4000).default(''),
  image: imageStringSchema.default(''),
  imageAlt: z.string().trim().max(200).default(''),
  imagePosition: z.enum(['left', 'right']).default('right'),
  imageWidth: z.enum(['narrow', 'normal', 'wide', 'full']).default('normal'),
  buttonText: z.string().trim().max(60).default(''),
  buttonHref: hrefSchema.default(''),
  style: sectionStyleSchema.optional(),
});

// ── v2 Engine Section Schema ─────────────────────────────────────────────────
// A flexible open-ended content schema so Gemini can compose any combination
// of section types. The `content` and `responsive` objects are stored as JSON.

const v2ButtonSchema = z.object({
  id: z.string().optional(),
  text: z.string().trim().max(80).default(''),
  href: hrefSchema.default(''),
  variant: z.enum(['primary', 'secondary', 'outline', 'ghost']).optional().default('primary'),
  size: z.enum(['sm', 'md', 'lg']).optional().default('md'),
});

// Generic content object — open-ended but bounded for security
const v2ContentSchema = z.object({
  // Heading / text
  eyebrow: z.string().trim().max(120).optional().default(''),
  title: z.string().trim().max(300).optional().default(''),
  subtitle: z.string().trim().max(500).optional().default(''),
  body: z.string().trim().max(5000).optional().default(''),
  badge: z.string().trim().max(120).optional().default(''),

  // Images (up to 12 — gallery, comparison, logo-cloud)
  images: z
    .array(
      z.object({
        id: z.string().optional(),
        url: imageStringSchema.default(''),
        alt: z.string().trim().max(200).optional().default(''),
        caption: z.string().trim().max(200).optional().default(''),
        href: hrefSchema.optional().default(''),
      })
    )
    .max(12)
    .optional(),

  // Single primary image (hero, image-text, banner)
  image: imageStringSchema.optional().default(''),
  imageAlt: z.string().trim().max(200).optional().default(''),
  imagePosition: z.enum(['left', 'right', 'center', 'background']).optional().default('right'),
  imageWidth: z.enum(['narrow', 'normal', 'wide', 'full']).optional().default('normal'),

  // Video
  videoUrl: z
    .string()
    .trim()
    .max(500)
    .refine(
      (v) => v === '' || /^https?:\/\//i.test(v),
      { message: 'Video URL must be an http(s) URL' }
    )
    .optional()
    .default(''),
  videoThumbnail: imageStringSchema.optional().default(''),

  // Buttons (up to 3)
  buttons: z.array(v2ButtonSchema).max(3).optional(),

  // Generic items array — used by most list sections
  items: z
    .array(
      z.object({
        id: z.string().optional(),
        title: z.string().trim().max(200).optional().default(''),
        subtitle: z.string().trim().max(400).optional().default(''),
        body: z.string().trim().max(800).optional().default(''),
        image: imageStringSchema.optional().default(''),
        icon: z.string().trim().max(40).optional().default(''),
        href: hrefSchema.optional().default(''),
        label: z.string().trim().max(100).optional().default(''),
        value: z.string().trim().max(200).optional().default(''),
        badge: z.string().trim().max(80).optional().default(''),
        rating: z.coerce.number().int().min(1).max(5).optional(),
        name: z.string().trim().max(100).optional().default(''),
        location: z.string().trim().max(100).optional().default(''),
        price: z.string().trim().max(60).optional().default(''),
        originalPrice: z.string().trim().max(60).optional().default(''),
        featured: z.boolean().optional().default(false),
        verified: z.boolean().optional().default(true),
        visible: z.boolean().optional().default(true),
      })
    )
    .max(50)
    .optional(),

  // Columns
  columns: z.coerce.number().int().min(1).max(6).optional().default(3),

  // Countdown target
  countdownTarget: z.string().trim().max(30).optional().default(''),

  // Comparison (left vs right)
  leftLabel: z.string().trim().max(80).optional().default(''),
  rightLabel: z.string().trim().max(80).optional().default(''),

  // Admin-only label
  name: z.string().trim().max(80).optional().default(''),
}).passthrough(); // passthrough allows future fields to be stored without validation failure

const v2ResponsiveSchema = z.object({
  mobileHide: z.boolean().optional().default(false),
  desktopHide: z.boolean().optional().default(false),
  mobileOrder: z.coerce.number().int().optional(),
  mobileColumns: z.coerce.number().int().min(1).max(4).optional(),
}).optional();

export const v2SectionSchema = z.object({
  id: z
    .string()
    .refine(
      (v) => ENGINE_SECTION_ID.test(v) || CUSTOM_SECTION_ID.test(v),
      { message: 'Section id must match sec-[a-z0-9]{4,20} or custom-[a-z0-9]{4,16}' }
    ),
  type: z.string().trim().min(1).max(60).refine(
    (v) => VALID_SECTIONS.includes(v),
    (v) => ({ message: `Unknown section type: "${v}". Supported: ${VALID_SECTIONS.join(', ')}` })
  ),
  visible: z.boolean().default(true),
  content: v2ContentSchema.optional().default({}),
  style: sectionStyleSchema.optional(),
  responsive: v2ResponsiveSchema,
});

const siteConfigSchema = z.object({
  theme: themeSchema.optional(),
  header: headerSchema.optional(),
  checkout: checkoutSchema.optional(),
  customSections: z.array(customSectionSchema).max(20).optional(),
  // v2 engine: fully dynamic sections
  sections: z.array(v2SectionSchema).max(80).optional(),
  schemaVersion: z.literal(2).optional(),
});

// ── Allowed section keys in sectionOrder ────────────────────────────────────
// v1 key OR custom-block id OR v2 section id
const sectionOrderEntrySchema = z.string().refine(
  (v) =>
    VALID_SECTIONS.includes(v) ||
    CUSTOM_SECTION_ID.test(v) ||
    ENGINE_SECTION_ID.test(v),
  (v) => ({ message: `Invalid section order entry: "${v}"` })
);

// ── Main update schema ───────────────────────────────────────────────────────

export const updateLandingPageSchema = z
  .object({
    productId: z.string().uuid().nullable().optional(),
    sectionOrder: z
      .array(sectionOrderEntrySchema)
      .min(1)
      .max(80)
      .optional(),
    // v1 built-in sections (fully preserved)
    heroSection: z
      .object({
        visible: z.boolean().default(true),
        badge: z.string().trim().max(120).optional().default(''),
        title: z.string().trim().min(1, 'Hero title is required').max(200),
        subtitle: z.string().trim().max(300).optional().default(''),
        description: z.string().trim().max(800).optional().default(''),
        bannerImage: imageStringSchema.optional().default(''),
        imagePosition: z.enum(['right', 'left']).default('right'),
        ctaText: z.string().trim().min(1, 'CTA text is required').max(80),
        showSecondaryCta: z.boolean().default(true),
        secondaryCtaText: z.string().trim().max(80).default(''),
        style: sectionStyleSchema.optional(),
      })
      .optional(),
    productSection: z
      .object({
        visible: z.boolean().default(true),
        eyebrow: z.string().trim().max(100).optional().default('Product Details'),
        title: z.string().trim().max(200).optional().default(''),
        subtitle: z.string().trim().max(400).optional().default(''),
        usageTitle: z.string().trim().max(100).default(''),
        ingredientsEyebrow: z.string().trim().max(100).default(''),
        ingredientsTitle: z.string().trim().max(200).default(''),
        style: sectionStyleSchema.optional(),
      })
      .optional(),
    benefits: z
      .object({
        visible: z.boolean().default(true),
        eyebrow: z.string().trim().max(100).optional().default('Key Benefits'),
        title: z.string().trim().max(200).optional().default(''),
        subtitle: z.string().trim().max(400).optional().default(''),
        columns: columnsSchema(4),
        items: z.array(benefitItemSchema).default([]),
        style: sectionStyleSchema.optional(),
      })
      .optional(),
    features: z
      .object({
        visible: z.boolean().default(true),
        eyebrow: z.string().trim().max(100).optional().default('Why It Stands Out'),
        title: z.string().trim().max(200).optional().default(''),
        subtitle: z.string().trim().max(400).optional().default(''),
        columns: columnsSchema(3),
        items: z.array(featureItemSchema).default([]),
        style: sectionStyleSchema.optional(),
      })
      .optional(),
    offerSection: z
      .object({
        visible: z.boolean().default(true),
        badge: z.string().trim().max(100).optional().default('Limited Time Offer'),
        title: z.string().trim().max(200).optional().default(''),
        description: z.string().trim().max(600).optional().default(''),
        discountText: z.string().trim().max(120).optional().default(''),
        ctaText: z.string().trim().max(80).optional().default('Claim Offer Now'),
        image: imageStringSchema.optional().default(''),
        style: sectionStyleSchema.optional(),
      })
      .optional(),
    reviewsSection: z
      .object({
        visible: z.boolean().default(true),
        eyebrow: z.string().trim().max(100).optional().default('Customer Feedback'),
        title: z.string().trim().max(200).optional().default(''),
        subtitle: z.string().trim().max(400).optional().default(''),
        columns: columnsSchema(3),
        items: z.array(reviewItemSchema).default([]),
        style: sectionStyleSchema.optional(),
      })
      .optional(),
    faqSection: z
      .object({
        visible: z.boolean().default(true),
        eyebrow: z.string().trim().max(100).optional().default('Common Questions'),
        title: z.string().trim().max(200).optional().default(''),
        subtitle: z.string().trim().max(400).optional().default(''),
        items: z.array(faqItemSchema).default([]),
        style: sectionStyleSchema.optional(),
      })
      .optional(),
    footerSection: z
      .object({
        visible: z.boolean().default(true),
        description: z.string().trim().max(500).optional().default(''),
        badgeText: z.string().trim().max(120).optional().default(''),
        phone: z.string().trim().max(40).optional().default(''),
        email: z.string().trim().max(120).optional().default(''),
        address: z.string().trim().max(250).optional().default(''),
        copyrightText: z.string().trim().max(200).optional().default(''),
        logoImage: imageStringSchema.default(''),
        logoText: z.string().trim().max(80).default(''),
        quickLinksTitle: z.string().trim().max(60).default(''),
        supportTitle: z.string().trim().max(60).default(''),
        links: z.array(linkItemSchema).max(12).default([]),
        social: z.array(socialItemSchema).max(8).default([]),
        showDeliveryCharges: z.boolean().default(true),
        style: sectionStyleSchema.optional(),
      })
      .optional(),
    // v2 engine in siteConfig
    siteConfig: siteConfigSchema.optional(),
    productUpdate: z
      .object({
        name: z.string().trim().min(2).max(200),
        shortDescription: z.string().trim().max(500).nullable().optional(),
        description: z.string().trim().max(5000).nullable().optional(),
        price: z.coerce.number().positive('Price must be greater than 0'),
        discountPrice: z.coerce.number().min(0).nullable().optional(),
      })
      .refine(
        (d) => d.discountPrice === null || d.discountPrice === undefined || d.discountPrice < d.price,
        { message: 'Sale price must be less than regular price', path: ['discountPrice'] }
      )
      .optional(),
  });
