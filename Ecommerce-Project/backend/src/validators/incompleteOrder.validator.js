// src/validators/incompleteOrder.validator.js
import { z } from 'zod';
import { isValidBdPhone, normalizeBdPhone } from '../utils/bdPhone.js';

const optionalBdPhone = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((val) => {
    if (!val) return null;
    const norm = normalizeBdPhone(val);
    return isValidBdPhone(norm) ? norm : val.replace(/[\s\-()]/g, '').slice(0, 20);
  });

export const upsertIncompleteOrderSchema = z.object({
  sessionId: z.string().trim().min(6).max(120),
  customerName: z.string().trim().max(120).optional().nullable(),
  phone: optionalBdPhone,
  email: z.string().trim().max(150).optional().nullable(),
  address: z.string().trim().max(500).optional().nullable(),
  district: z.string().trim().max(100).optional().nullable(),
  deliveryArea: z.enum(['INSIDE_DHAKA', 'OUTSIDE_DHAKA']).optional().nullable(),
  note: z.string().trim().max(1000).optional().nullable(),
  source: z.string().trim().max(60).optional().default('checkout_form'),
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        variantId: z.string().uuid().optional().nullable(),
        productName: z.string().max(200).optional(),
        variantLabel: z.string().max(120).optional().nullable(),
        quantity: z.number().int().min(1).max(100),
        unitPrice: z.coerce.number().nonnegative().optional(),
      })
    )
    .optional()
    .nullable(),
  subtotal: z.coerce.number().nonnegative().optional().nullable(),
  deliveryCharge: z.coerce.number().nonnegative().optional().nullable(),
  total: z.coerce.number().nonnegative().optional().nullable(),
  website: z.string().max(200).optional().nullable(), // honeypot
});

export const updateIncompleteOrderSchema = z.object({
  status: z.enum(['NEW', 'CONTACTED', 'CONFIRMED', 'CONVERTED', 'CANCELLED']).optional(),
  callNotes: z.string().max(2000).optional().nullable(),
  logCall: z.boolean().optional().default(false),
  customerName: z.string().trim().max(120).optional().nullable(),
  phone: optionalBdPhone,
  address: z.string().trim().max(500).optional().nullable(),
  district: z.string().trim().max(100).optional().nullable(),
  deliveryArea: z.enum(['INSIDE_DHAKA', 'OUTSIDE_DHAKA']).optional().nullable(),
});
