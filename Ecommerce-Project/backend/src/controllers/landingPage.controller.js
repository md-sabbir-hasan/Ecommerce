// src/controllers/landingPage.controller.js
import { z } from 'zod';
import { ApiResponse } from '../utils/ApiResponse.js';
import { validate } from '../utils/validate.js';
import { updateLandingPageSchema } from '../validators/landingPage.validator.js';
import {
  getAdminLandingPageData,
  getLandingRevision,
  getOrCreateLandingPage,
  listLandingRevisions,
  restoreLandingRevision,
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
    const data = await updateLandingPageData(payload, { user: req.user });
    return ApiResponse.success(res, data, 'Landing page updated successfully');
  } catch (error) {
    next(error);
  }
}

const revisionParamsSchema = z.object({ id: z.string().uuid('Invalid revision id') });

export async function listAdminLandingRevisions(req, res, next) {
  try {
    const data = await listLandingRevisions();
    return ApiResponse.success(res, data, 'Landing page revisions retrieved');
  } catch (error) {
    next(error);
  }
}

export async function getAdminLandingRevision(req, res, next) {
  try {
    const { id } = validate(revisionParamsSchema, req.params);
    const data = await getLandingRevision(id);
    return ApiResponse.success(res, data, 'Landing page revision retrieved');
  } catch (error) {
    next(error);
  }
}

export async function restoreAdminLandingRevision(req, res, next) {
  try {
    const { id } = validate(revisionParamsSchema, req.params);
    const data = await restoreLandingRevision(id, req.user);
    return ApiResponse.success(res, data, 'Landing page restored to the selected version');
  } catch (error) {
    next(error);
  }
}
