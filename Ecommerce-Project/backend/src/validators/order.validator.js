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
  website: z.string().max(200).optional().nullable(), // Honeypot field (must remain empty)
  sessionId: z.string().max(120).optional().nullable(),
  tracking: z
    .object({
      eventId: z.string().max(120).optional().nullable(),
      fbp: z.string().max(200).optional().nullable(),
      fbc: z.string().max(200).optional().nullable(),
      gaClientId: z.string().max(120).optional().nullable(),
      sourceUrl: z.string().max(500).optional().nullable(),
    })
    .optional()
    .nullable(),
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

export const updatePaymentStatusSchema = z.object({
  paymentStatus: z.enum(['UNPAID', 'PAID', 'REFUNDED']),
});

export const dispatchCourierSchema = z.object({
  provider: z.enum(['STEADFAST']).optional().default('STEADFAST'),
  markShipped: z.boolean().optional().default(true),
});

export const cancelOrderSchema = z.object({
  note: z.string().max(500).optional().nullable(),
});

export const trackOrderQuerySchema = z.object({
  phone: bdPhoneSchema,
});

export const assignOrdersSchema = z
  .object({
    orderIds: z.array(z.string().uuid()).min(1).max(200).optional(),
    count: z.coerce.number().int().min(1).max(200).optional(),
    status: z.enum(['PENDING', 'CONFIRMED']).optional(),
    assigneeId: z.string().uuid().nullable(),
  })
  .refine((d) => d.orderIds || d.count, {
    message: 'Provide either orderIds or count',
  })
  .refine((d) => !(d.orderIds && d.count), {
    message: 'Provide orderIds or count, not both',
  })
  .refine((d) => !(d.count && !d.assigneeId), {
    message: 'Choose a staff member to assign orders to',
  });
