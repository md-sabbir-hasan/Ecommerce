// src/controllers/aiConversation.controller.js
// Handles all conversational AI design engine endpoints.

import { ApiResponse } from '../utils/ApiResponse.js';
import { validate } from '../utils/validate.js';
import {
  conversationTurnSchema,
  getSessionSchema,
  saveConversationDraftSchema,
} from '../validators/aiConversation.validator.js';
import {
  processConversationTurn,
  getOrCreateSession,
  listSessions,
  getSession,
  archiveSession,
  exportSessionHistory,
} from '../services/aiConversation.service.js';
import { saveLandingPageDraft, publishLandingPageDraft } from '../services/aiLandingPage.service.js';
import { AppError } from '../utils/AppError.js';

/**
 * POST /ai/conversation/chat
 * Process a single conversational turn with the AI design engine.
 */
export async function chat(req, res, next) {
  try {
    const payload = validate(conversationTurnSchema, req.body);
    const data = await processConversationTurn(payload, req.user);
    return ApiResponse.success(res, data, 'AI response generated');
  } catch (error) {
    next(error);
  }
}

/**
 * GET /ai/conversation/sessions
 * List recent conversation sessions for the current admin.
 */
export async function getSessions(req, res, next) {
  try {
    const params = validate(getSessionSchema, req.query);
    const data = await listSessions({
      adminId: req.user?.id,
      limit: params.limit,
    });
    return ApiResponse.success(res, data, 'Conversation sessions retrieved');
  } catch (error) {
    next(error);
  }
}

/**
 * GET /ai/conversation/sessions/:sessionId
 * Get a single session with its full message history.
 */
export async function getSessionById(req, res, next) {
  try {
    const data = await getSession(req.params.sessionId);
    return ApiResponse.success(res, data, 'Conversation session retrieved');
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /ai/conversation/sessions/:sessionId
 * Archive (soft-delete) a conversation session.
 */
export async function deleteSession(req, res, next) {
  try {
    const data = await archiveSession(req.params.sessionId);
    return ApiResponse.success(res, { id: data.id, status: data.status }, 'Session archived');
  } catch (error) {
    next(error);
  }
}

/**
 * GET /ai/conversation/sessions/:sessionId/export
 * Export the conversation history and last draft as a structured object.
 */
export async function exportSession(req, res, next) {
  try {
    const data = await exportSessionHistory(req.params.sessionId);
    return ApiResponse.success(res, data, 'Session exported');
  } catch (error) {
    next(error);
  }
}

/**
 * POST /ai/conversation/sessions/:sessionId/save-draft
 * Save the conversation's current draft without publishing.
 */
export async function saveSessionDraft(req, res, next) {
  try {
    const payload = validate(saveConversationDraftSchema, req.body || {});
    let draft = payload.draft;
    if (!draft) {
      const session = await getSession(req.params.sessionId);
      draft = session.lastDraft;
    }
    if (!draft) {
      throw new AppError('No draft available in request or session to save', 400);
    }
    const data = await saveLandingPageDraft(draft, req.user);
    return ApiResponse.success(res, data, 'Draft saved from conversation');
  } catch (error) {
    next(error);
  }
}

/**
 * POST /ai/conversation/sessions/:sessionId/publish
 * Publish the conversation's current draft to the live storefront.
 */
export async function publishSessionDraft(req, res, next) {
  try {
    const payload = validate(saveConversationDraftSchema, req.body || {});
    let draft = payload.draft;
    if (!draft) {
      const session = await getSession(req.params.sessionId);
      draft = session.lastDraft;
    }
    const data = await publishLandingPageDraft(draft, req.user);
    return ApiResponse.success(res, data, 'Landing page published from conversation');
  } catch (error) {
    next(error);
  }
}

/**
 * POST /ai/conversation/sessions
 * Create a new empty conversation session.
 */
export async function createSession(req, res, next) {
  try {
    const session = await getOrCreateSession({
      adminId: req.user?.id,
      productId: req.body?.productId || undefined,
    });
    return ApiResponse.success(
      res,
      {
        id: session.id,
        title: session.title,
        status: session.status,
        createdAt: session.createdAt,
      },
      'Conversation session created'
    );
  } catch (error) {
    next(error);
  }
}
