// src/validators/aiLandingPage.validator.js
import { z } from 'zod';
import { SUPPORTED_GEMINI_MODELS } from '../services/gemini.service.js';

const MODEL_IDS = SUPPORTED_GEMINI_MODELS.map((m) => m.id);

const geminiModelSchema = z
  .string()
  .trim()
  .min(3)
  .max(100)
  .refine(
    (val) => MODEL_IDS.includes(val) || /^gemini-[a-z0-9._-]+$/i.test(val),
    { message: `Model must be a valid Gemini model ID (e.g. ${MODEL_IDS.join(', ')})` }
  );

// Accepts either { url } (/uploads/... or https://...) or { base64, mimeType } (max ~7MB base64 string for 5MB binary)
const imageInputSchema = z
  .object({
    url: z
      .string()
      .trim()
      .max(1000)
      .refine(
        (val) => val.startsWith('/uploads/') || val.startsWith('http://') || val.startsWith('https://'),
        { message: 'Image URL must be an /uploads/ path or http(s) URL' }
      )
      .optional(),
    base64: z.string().trim().max(7_000_000, 'Image payload exceeds 5MB limit').optional(),
    mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']).optional(),
  })
  .refine((v) => Boolean(v.url || v.base64), {
    message: 'Image input must provide either url or base64',
  });

export const updateAIConfigSchema = z
  .object({
    isEnabled: z.boolean().optional(),
    apiKey: z
      .string()
      .trim()
      .min(10, 'Gemini API key appears too short')
      .max(256, 'Gemini API key exceeds maximum length')
      .optional(),
    model: geminiModelSchema.optional(),
  })
  .refine(
    (v) => v.isEnabled !== undefined || v.apiKey !== undefined || v.model !== undefined,
    { message: 'At least one configuration field (isEnabled, apiKey, or model) is required' }
  );

export const testAIConnectionSchema = z.object({
  apiKey: z.string().trim().min(10).max(256).optional(),
  model: geminiModelSchema.optional(),
});

export const generateLandingPageSchema = z.object({
  productId: z.string().uuid('Invalid product ID').optional(),
  prompt: z.string().trim().max(2000, 'Prompt cannot exceed 2000 characters').optional().default(''),
  language: z.enum(['English', 'Bengali', 'Bilingual (English + Bengali)']).optional().default('English'),
  tone: z.string().trim().max(100).optional().default(''),
  referenceImage: imageInputSchema.optional(),
  productImages: z.array(imageInputSchema).max(4, 'Maximum 4 product images allowed').optional(),
  save: z.boolean().optional().default(false),
});

const EDITABLE_SECTIONS = [
  'hero',
  'product',
  'benefits',
  'features',
  'offer',
  'reviews',
  'faq',
  'footer',
  'theme',
  'custom',
];

export const editLandingPageSchema = z.object({
  instruction: z
    .string()
    .trim()
    .min(3, 'Edit instruction must be at least 3 characters')
    .max(2000, 'Edit instruction cannot exceed 2000 characters'),
  productId: z.string().uuid('Invalid product ID').optional(),
  targetSections: z.array(z.enum(EDITABLE_SECTIONS)).max(10).optional(),
  referenceImage: imageInputSchema.optional(),
  currentDraft: z.record(z.string(), z.any()).optional(),
  save: z.boolean().optional().default(false),
});

export const regenerateSectionSchema = z.object({
  section: z.enum(EDITABLE_SECTIONS),
  instruction: z.string().trim().max(1000, 'Instruction cannot exceed 1000 characters').optional().default(''),
  tone: z.string().trim().max(100).optional().default(''),
  productId: z.string().uuid('Invalid product ID').optional(),
  customSectionId: z.string().trim().max(60).optional(),
  currentDraft: z.record(z.string(), z.any()).optional(),
  save: z.boolean().optional().default(false),
});

export const saveDraftSchema = z.object({
  draft: z.record(z.string(), z.any()),
});

export const publishDraftSchema = z.object({
  draft: z.record(z.string(), z.any()).optional(),
});
