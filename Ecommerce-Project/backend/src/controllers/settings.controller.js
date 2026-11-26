// src/controllers/settings.controller.js
import { ApiResponse } from '../utils/ApiResponse.js';
import { validate } from '../utils/validate.js';
import { updateSettingsSchema } from '../validators/settings.validator.js';
import * as settingsService from '../services/settings.service.js';

export async function getSettings(req, res, next) {
  try {
    const settings = await settingsService.getStoreSettings();
    return ApiResponse.success(res, settings, 'Store settings retrieved');
  } catch (error) {
    next(error);
  }
}

export async function updateSettings(req, res, next) {
  try {
    const data = validate(updateSettingsSchema, req.body);
    const settings = await settingsService.updateStoreSettings(data);
    return ApiResponse.success(res, settings, 'Store settings updated');
  } catch (error) {
    next(error);
  }
}
