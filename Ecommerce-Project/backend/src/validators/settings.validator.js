// src/validators/settings.validator.js
import { z } from 'zod';

export const updateSettingsSchema = z.object({
  storeName: z.string().trim().min(2).max(150).optional(),
  storePhone: z.string().trim().max(30).optional().nullable(),
  storeEmail: z.string().trim().email().optional().nullable().or(z.literal('')),
  storeAddress: z.string().trim().max(500).optional().nullable(),
  whatsappNumber: z.string().trim().max(30).optional().nullable(),
  announcementText: z.string().trim().max(300).optional().nullable(),
  insideDhakaCharge: z.coerce.number().nonnegative('Inside Dhaka charge cannot be negative').optional(),
  outsideDhakaCharge: z.coerce.number().nonnegative('Outside Dhaka charge cannot be negative').optional(),
  freeDeliveryMinOrder: z.coerce.number().nonnegative().optional().nullable(),
  currency: z.string().trim().min(3).max(10).optional(),
  gtmId: z.string().trim().max(50).optional().nullable(),
  ga4MeasurementId: z.string().trim().max(50).optional().nullable(),
  fbPixelId: z.string().trim().max(50).optional().nullable(),
  telegramEnabled: z.boolean().optional(),
  steadfastEnabled: z.boolean().optional(),
  // Write-only: blank/omitted = keep the saved value
  steadfastApiKey: z.string().trim().max(200).optional().nullable(),
  steadfastSecretKey: z.string().trim().max(200).optional().nullable(),
  clearSteadfastCredentials: z.boolean().optional(),
});
