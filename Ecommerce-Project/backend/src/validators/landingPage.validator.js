// src/validators/landingPage.validator.js
import { z } from 'zod';

const VALID_SECTIONS = [
  'hero',
  'benefits',
  'features',
  'product',
  'offer',
  'reviews',
  'faq',
];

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

const benefitItemSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(1, 'Benefit title is required').max(150),
  description: z.string().trim().min(1, 'Benefit description is required').max(500),
  icon: z.string().trim().max(40).optional().default('check'),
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
  verified: z.boolean().optional().default(true),
  visible: z.boolean().optional().default(true),
});

const faqItemSchema = z.object({
  id: z.string().optional(),
  question: z.string().trim().min(1, 'FAQ question is required').max(300),
  answer: z.string().trim().min(1, 'FAQ answer is required').max(1500),
});

export const updateLandingPageSchema = z
  .object({
    productId: z.string().uuid().nullable().optional(),
    sectionOrder: z
      .array(z.enum(VALID_SECTIONS))
      .min(1)
      .optional(),
    heroSection: z
      .object({
        visible: z.boolean().default(true),
        badge: z.string().trim().max(120).optional().default(''),
        title: z.string().trim().min(1, 'Hero title is required').max(200),
        subtitle: z.string().trim().max(300).optional().default(''),
        description: z.string().trim().max(800).optional().default(''),
        bannerImage: imageStringSchema.optional().default(''),
        ctaText: z.string().trim().min(1, 'CTA text is required').max(80),
      })
      .optional(),
    productSection: z
      .object({
        visible: z.boolean().default(true),
        eyebrow: z.string().trim().max(100).optional().default('Product Details'),
        title: z.string().trim().max(200).optional().default(''),
        subtitle: z.string().trim().max(400).optional().default(''),
      })
      .optional(),
    benefits: z
      .object({
        visible: z.boolean().default(true),
        eyebrow: z.string().trim().max(100).optional().default('Key Benefits'),
        title: z.string().trim().max(200).optional().default(''),
        subtitle: z.string().trim().max(400).optional().default(''),
        items: z.array(benefitItemSchema).default([]),
      })
      .optional(),
    features: z
      .object({
        visible: z.boolean().default(true),
        eyebrow: z.string().trim().max(100).optional().default('Why It Stands Out'),
        title: z.string().trim().max(200).optional().default(''),
        subtitle: z.string().trim().max(400).optional().default(''),
        items: z.array(featureItemSchema).default([]),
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
      })
      .optional(),
    reviewsSection: z
      .object({
        visible: z.boolean().default(true),
        eyebrow: z.string().trim().max(100).optional().default('Customer Feedback'),
        title: z.string().trim().max(200).optional().default(''),
        subtitle: z.string().trim().max(400).optional().default(''),
        items: z.array(reviewItemSchema).default([]),
      })
      .optional(),
    faqSection: z
      .object({
        visible: z.boolean().default(true),
        eyebrow: z.string().trim().max(100).optional().default('Common Questions'),
        title: z.string().trim().max(200).optional().default(''),
        subtitle: z.string().trim().max(400).optional().default(''),
        items: z.array(faqItemSchema).default([]),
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
      })
      .optional(),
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
