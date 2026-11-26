// src/controllers/settings.controller.js
import { ApiResponse } from '../utils/ApiResponse.js';
import { validate } from '../utils/validate.js';
import { updateSettingsSchema } from '../validators/settings.validator.js';
import * as settingsService from '../services/settings.service.js';
import { isCloudinaryConfigured } from '../services/upload.service.js';
import { isTelegramConfigured } from '../services/telegram.service.js';
import { getAnalyticsIntegrationStatus } from '../services/analytics.service.js';
import { getCourierAdapter } from '../services/courier/CourierFactory.js';

export async function getPublicSettings(req, res, next) {
  try {
    const s = await settingsService.getStoreSettings();
    return ApiResponse.success(
      res,
      {
        storeName: s.storeName,
        storePhone: s.storePhone,
        storeEmail: s.storeEmail,
        storeAddress: s.storeAddress,
        whatsappNumber: s.whatsappNumber,
        announcementText: s.announcementText,
        insideDhakaCharge: Number(s.insideDhakaCharge),
        outsideDhakaCharge: Number(s.outsideDhakaCharge),
        freeDeliveryMinOrder: s.freeDeliveryMinOrder !== null ? Number(s.freeDeliveryMinOrder) : null,
        currency: s.currency,
        gtmId: s.gtmId || null,
        ga4MeasurementId: s.ga4MeasurementId || null,
        fbPixelId: s.fbPixelId || null,
      },
      'Public store settings retrieved'
    );
  } catch (error) {
    next(error);
  }
}

export async function getIntegrationsStatus(req, res, next) {
  try {
    const steadfast = await getCourierAdapter('STEADFAST');
    const analytics = getAnalyticsIntegrationStatus();
    return ApiResponse.success(
      res,
      {
        cloudinaryConfigured: isCloudinaryConfigured(),
        telegramConfigured: isTelegramConfigured(),
        steadfastConfigured: steadfast.isConfigured(),
        ...analytics,
      },
      'Integration status retrieved'
    );
  } catch (error) {
    next(error);
  }
}

export async function getSettings(req, res, next) {
  try {
    const settings = await settingsService.getStoreSettings();
    return ApiResponse.success(res, settingsService.toAdminSettings(settings), 'Store settings retrieved');
  } catch (error) {
    next(error);
  }
}

export async function updateSettings(req, res, next) {
  try {
    const data = validate(updateSettingsSchema, req.body);
    const settings = await settingsService.updateStoreSettings(data);
    return ApiResponse.success(res, settingsService.toAdminSettings(settings), 'Store settings updated');
  } catch (error) {
    next(error);
  }
}
