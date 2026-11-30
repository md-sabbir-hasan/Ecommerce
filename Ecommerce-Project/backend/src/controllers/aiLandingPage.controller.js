// src/controllers/aiLandingPage.controller.js
import { ApiResponse } from '../utils/ApiResponse.js';
import { validate } from '../utils/validate.js';
import {
  updateAIConfigSchema,
  testAIConnectionSchema,
  generateLandingPageSchema,
  editLandingPageSchema,
  regenerateSectionSchema,
  saveDraftSchema,
  publishDraftSchema,
} from '../validators/aiLandingPage.validator.js';
import {
  getAdminAIConfig,
  updateAdminAIConfig,
  deleteAdminAIConfigKey,
  testAdminAIConnection,
} from '../services/aiConfig.service.js';
import {
  generateLandingPage,
  editLandingPage,
  regenerateLandingSection,
  listAIGenerationHistory,
  getAIGenerationHistoryItem,
  restoreAIGenerationHistoryItem,
  saveLandingPageDraft,
  publishLandingPageDraft,
} from '../services/aiLandingPage.service.js';

export async function getAIConfig(req, res, next) {
  try {
    const data = await getAdminAIConfig();
    return ApiResponse.success(res, data, 'AI configuration retrieved');
  } catch (error) {
    next(error);
  }
}

export async function updateAIConfig(req, res, next) {
  try {
    const payload = validate(updateAIConfigSchema, req.body);
    const data = await updateAdminAIConfig(payload, req.user);
    return ApiResponse.success(res, data, 'AI configuration updated');
  } catch (error) {
    next(error);
  }
}

export async function deleteAIConfigKey(req, res, next) {
  try {
    const data = await deleteAdminAIConfigKey(req.user);
    return ApiResponse.success(res, data, 'Gemini API key deleted and AI disabled');
  } catch (error) {
    next(error);
  }
}

export async function testAIConnection(req, res, next) {
  try {
    const payload = validate(testAIConnectionSchema, req.body || {});
    const data = await testAdminAIConnection(payload, req.user);
    return ApiResponse.success(res, data, 'Gemini connection test succeeded');
  } catch (error) {
    next(error);
  }
}

export async function generateAILandingPage(req, res, next) {
  try {
    const payload = validate(generateLandingPageSchema, req.body || {});
    const data = await generateLandingPage(payload, req.user);
    return ApiResponse.success(res, data, 'AI landing page generated');
  } catch (error) {
    next(error);
  }
}

export async function editAILandingPage(req, res, next) {
  try {
    const payload = validate(editLandingPageSchema, req.body);
    const data = await editLandingPage(payload, req.user);
    return ApiResponse.success(res, data, 'AI landing page edit generated');
  } catch (error) {
    next(error);
  }
}

export async function regenerateAISection(req, res, next) {
  try {
    const payload = validate(regenerateSectionSchema, req.body);
    const data = await regenerateLandingSection(payload, req.user);
    return ApiResponse.success(res, data, 'AI section regenerated');
  } catch (error) {
    next(error);
  }
}

export async function getAIHistory(req, res, next) {
  try {
    const data = await listAIGenerationHistory(req.query?.limit);
    return ApiResponse.success(res, data, 'AI generation history retrieved');
  } catch (error) {
    next(error);
  }
}

export async function getAIHistoryItem(req, res, next) {
  try {
    const data = await getAIGenerationHistoryItem(req.params.id);
    return ApiResponse.success(res, data, 'AI generation history item retrieved');
  } catch (error) {
    next(error);
  }
}

export async function restoreAIHistoryItem(req, res, next) {
  try {
    const data = await restoreAIGenerationHistoryItem(req.params.id, req.user);
    return ApiResponse.success(res, data, 'AI snapshot restored as draft');
  } catch (error) {
    next(error);
  }
}

export async function saveAIDraft(req, res, next) {
  try {
    const payload = validate(saveDraftSchema, req.body);
    const data = await saveLandingPageDraft(payload.draft, req.user);
    return ApiResponse.success(res, data, 'Landing page draft saved');
  } catch (error) {
    next(error);
  }
}

export async function publishAIDraft(req, res, next) {
  try {
    const payload = validate(publishDraftSchema, req.body || {});
    const data = await publishLandingPageDraft(payload.draft, req.user);
    return ApiResponse.success(res, data, 'Landing page published to storefront');
  } catch (error) {
    next(error);
  }
}
