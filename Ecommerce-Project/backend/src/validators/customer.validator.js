// src/validators/customer.validator.js
import { z } from 'zod';
import { isValidBdPhone, normalizeBdPhone } from '../utils/bdPhone.js';

const bdPhoneSchema = z
  .string()
  .trim()
  .refine(isValidBdPhone, 'Invalid Bangladesh mobile number (expected 01XXXXXXXXX)')
  .transform(normalizeBdPhone);

export const addressSchema = z.object({
  label: z.string().trim().min(1).max(50).optional().default('Home'),
  recipientName: z.string().trim().min(2).max(120),
  phone: bdPhoneSchema,
  addressLine: z.string().trim().min(5, 'Address must be at least 5 characters').max(500),
  district: z.string().trim().min(2).max(100),
  thana: z.string().trim().max(100).optional().nullable(),
  area: z.enum(['INSIDE_DHAKA', 'OUTSIDE_DHAKA']),
  isDefault: z.boolean().optional().default(false),
});

export const createCustomerSchema = z.object({
  name: z.string().trim().min(2, 'Customer name is required').max(120),
  phone: bdPhoneSchema,
  email: z.string().trim().email('Invalid email').optional().nullable().or(z.literal('')),
  address: z.string().trim().min(5, 'Address must be at least 5 characters').max(500),
  district: z.string().trim().min(2, 'District is required').max(100),
  area: z.enum(['INSIDE_DHAKA', 'OUTSIDE_DHAKA']),
  addresses: z.array(addressSchema).optional(),
});

export const updateCustomerSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  phone: bdPhoneSchema.optional(),
  email: z.string().trim().email('Invalid email').optional().nullable().or(z.literal('')),
  address: z.string().trim().min(5).max(500).optional(),
  district: z.string().trim().min(2).max(100).optional(),
  area: z.enum(['INSIDE_DHAKA', 'OUTSIDE_DHAKA']).optional(),
  isActive: z.boolean().optional(),
  addAddress: addressSchema.optional(),
});
