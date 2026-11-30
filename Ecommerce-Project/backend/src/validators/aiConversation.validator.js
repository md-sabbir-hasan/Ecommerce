// src/validators/aiConversation.validator.js
import { z } from 'zod';

// Accepts either { url } (/uploads/... or https://...) or { base64, mimeType }
const imageInputSchema = z
  .object({
    url: z
      .string()
      .trim()
      .max(1000)
      .refine(
        (val) =>
          val.startsWith('/uploads/') ||
          val.startsWith('http://') ||
          val.startsWith('https://'),
        { message: 'Image URL must be an /uploads/ path or http(s) URL' }
      )
      .optional(),
    base64: z.string().trim().max(7_000_000, 'Image payload exceeds 5MB limit').optional(),
    mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']).optional(),
  })
  .refine((v) => Boolean(v.url || v.base64), {
    message: 'Image input must provide either url or base64',
  });

/**
 * Schema for a single conversational turn (POST /ai/conversation/chat).
 */
export const conversationTurnSchema = z.object({
  /** Admin's natural language message. Required. */
  message: z
    .string()
    .trim()
    .min(1, 'Message cannot be empty')
    .max(3000, 'Message cannot exceed 3000 characters'),

  /** Existing session ID — omit to start a new session. */
  sessionId: z.string().uuid('Invalid session ID').optional(),

  /** Product to use as context — overrides session product. */
  productId: z.string().uuid('Invalid product ID').optional(),

  /** Optional reference image for design inspiration. */
  referenceImage: imageInputSchema.optional(),

  /** Optional multiple reference images/screenshots (up to 3). */
  referenceImages: z.array(imageInputSchema).max(3, 'Maximum 3 reference images allowed').optional(),

  /** Current landing page draft held by the frontend. */
  currentDraft: z.record(z.string(), z.any()).optional(),

  /**
   * Whether to auto-save the generated/updated draft to the database.
   * Does NOT publish to the live storefront.
   */
  save: z.boolean().optional().default(false),

  /**
   * Override: force this turn to be treated as a generation request.
   * Useful when the frontend has a "Generate Now" button.
   */
  forceGenerate: z.boolean().optional().default(false),
});

/**
 * Schema for fetching a session's history.
 */
export const getSessionSchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).optional().default(50),
});

/**
 * Schema for archiving a session.
 */
export const archiveSessionSchema = z.object({
  sessionId: z.string().uuid('Invalid session ID'),
});

/**
 * Schema for saving or publishing a draft produced within a conversation turn.
 * If `draft` is omitted, the backend falls back to the session's `lastDraft`.
 */
export const saveConversationDraftSchema = z.object({
  sessionId: z.string().uuid('Invalid session ID').optional(),
  draft: z.record(z.string(), z.any()).optional(),
});
