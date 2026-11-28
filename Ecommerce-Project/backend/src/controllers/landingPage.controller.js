// src/controllers/landingPage.controller.js
import { ApiResponse } from '../utils/ApiResponse.js';
import { validate } from '../utils/validate.js';
import { updateLandingPageSchema } from '../validators/landingPage.validator.js';
import {
  getAdminLandingPageData,
  getOrCreateLandingPage,
  updateLandingPageData,
} from '../services/landingPage.service.js';

export async function getPublicLandingPage(req, res, next) {
  try {
    const data = await getOrCreateLandingPage();
    return ApiResponse.success(res, data, 'Landing page retrieved');
  } catch (error) {
    next(error);
  }
}

export async function getAdminLandingPage(req, res, next) {
  try {
    const data = await getAdminLandingPageData();
    return ApiResponse.success(res, data, 'Admin landing page retrieved');
  } catch (error) {
    next(error);
  }
}

export async function updateAdminLandingPage(req, res, next) {
  try {
    const payload = validate(updateLandingPageSchema, req.body);
    const data = await updateLandingPageData(payload);
    return ApiResponse.success(res, data, 'Landing page updated successfully');
  } catch (error) {
    next(error);
  }
}
