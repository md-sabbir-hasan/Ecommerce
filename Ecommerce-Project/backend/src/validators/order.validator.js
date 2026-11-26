// src/validators/order.validator.js
import { z } from 'zod';
import { isValidBdPhone, normalizeBdPhone } from '../utils/bdPhone.js';

const bdPhoneSchema = z
  .string()
  .trim()
  .refine(isValidBdPhone, 'Invalid Bangladesh mobile number (expected 01XXXXXXXXX)')
  .transform(normalizeBdPhone);

export const createOrderSchema = z.object({
  customer: z.object({
    name: z.string().trim().min(2, 'Customer name is required').max(120),
    phone: bdPhoneSchema,
    email: z.string().trim().email('Invalid email').optional().nullable().or(z.literal('')),
    address: z.string().trim().min(5, 'Delivery address is required').max(500),
    district: z.string().trim().min(2, 'District is required').max(100),
    thana: z.string().trim().max(100).optional().nullable(),
  }),
  deliveryArea: z.enum(['INSIDE_DHAKA', 'OUTSIDE_DHAKA']),
  paymentMethod: z.enum(['CASH_ON_DELIVERY']).optional().default('CASH_ON_DELIVERY'),
  note: z.string().max(1000).optional().nullable(),
  items: z
    .array(
      z.object({
        productId: z.string().uuid('Invalid product ID'),
        variantId: z.string().uuid('Invalid variant ID').optional().nullable(),
        quantity: z.number().int().min(1, 'Quantity must be at least 1').max(100),
      })
    )
    .min(1, 'Order must contain at least one item'),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED']),
  note: z.string().max(500).optional().nullable(),
});

export const cancelOrderSchema = z.object({
  note: z.string().max(500).optional().nullable(),
});

export const trackOrderQuerySchema = z.object({
  phone: bdPhoneSchema,
});
