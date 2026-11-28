// src/validators/product.validator.js
import { z } from 'zod';

const imageInputSchema = z.object({
  url: z
    .string()
    .trim()
    .refine(
      (val) => /^https?:\/\/.+/.test(val) || val.startsWith('/uploads/'),
      'Image URL must be a valid URL or uploaded asset path'
    ),
  altText: z.string().max(255).optional().nullable(),
  isPrimary: z.boolean().optional().default(false),
  sortOrder: z.number().int().min(0).optional().default(0),
});

const variantInputSchema = z.object({
  id: z.string().uuid().optional(),
  sku: z.string().trim().min(1).max(100).optional().nullable(),
  name: z.string().trim().min(1, 'Variant name is required').max(100),
  value: z.string().trim().min(1, 'Variant value is required').max(100),
  stock: z.number().int().min(0, 'Stock cannot be negative').default(0),
  priceDiff: z.coerce.number().default(0),
  isActive: z.boolean().optional().default(true),
});

export const createProductSchema = z.object({
  name: z.string().trim().min(2, 'Product name must be at least 2 characters').max(200),
  slug: z.string().trim().min(2).max(220).optional(),
  sku: z.string().trim().min(1).max(100).optional().nullable(),
  shortDescription: z.string().max(500).optional().nullable(),
  description: z.string().optional().nullable(),
  price: z.coerce.number().positive('Price must be greater than 0'),
  discountPrice: z.coerce.number().nonnegative('Discount price cannot be negative').optional().nullable(),
  stock: z.number().int().min(0, 'Stock cannot be negative').default(0),
  isActive: z.boolean().optional().default(true),
  isFeatured: z.boolean().optional().default(false),
  categoryId: z.string().uuid('Invalid category ID').optional().nullable(),
  landingContent: z.record(z.string(), z.any()).optional().nullable(),
  images: z.array(imageInputSchema).optional().default([]),
  variants: z.array(variantInputSchema).optional().default([]),
});

export const updateProductSchema = createProductSchema.partial();

export const productStatusSchema = z.object({
  isActive: z.boolean(),
});

export const createCategorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required').max(100),
  slug: z.string().trim().min(2).max(120).optional(),
  description: z.string().max(500).optional().nullable(),
  imageUrl: z.string().url().optional().nullable(),
  sortOrder: z.number().int().min(0).optional().default(0),
  isActive: z.boolean().optional().default(true),
});
