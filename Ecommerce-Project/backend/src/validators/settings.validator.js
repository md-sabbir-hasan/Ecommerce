// src/validators/settings.validator.js
import { z } from 'zod';

export const updateSettingsSchema = z.object({
  storeName: z.string().trim().min(2).max(150).optional(),
  storePhone: z.string().trim().max(30).optional().nullable(),
  storeEmail: z.string().trim().email().optional().nullable().or(z.literal('')),
  storeAddress: z.string().trim().max(500).optional().nullable(),
  insideDhakaCharge: z.coerce.number().nonnegative('Inside Dhaka charge cannot be negative').optional(),
  outsideDhakaCharge: z.coerce.number().nonnegative('Outside Dhaka charge cannot be negative').optional(),
  freeDeliveryMinOrder: z.coerce.number().nonnegative().optional().nullable(),
  currency: z.string().trim().min(3).max(10).optional(),
});
