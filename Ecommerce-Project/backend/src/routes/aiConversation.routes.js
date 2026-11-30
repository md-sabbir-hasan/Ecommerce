// src/routes/aiConversation.routes.js
// Conversational AI Design Engine routes — all require ADMIN authentication.

import { Router } from 'express';
import {
  chat,
  getSessions,
  getSessionById,
  deleteSession,
  exportSession,
  saveSessionDraft,
  publishSessionDraft,
  createSession,
} from '../controllers/aiConversation.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { adminReadLimiter, aiLandingLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// All conversation routes require ADMIN authentication
router.use(authenticate, authorize('ADMIN'));

// ── Conversation Turns ────────────────────────────────────────────────────────

/**
 * POST /api/ai/conversation/chat
 * Core endpoint: send a message to the AI design engine.
 *
 * Request body: { message, sessionId?, productId?, referenceImage?, currentDraft?, save?, forceGenerate? }
 * Response: { sessionId, responseType, message, designPlan, draft, patchSections, followUpSuggestions, ... }
 */
router.post('/chat', aiLandingLimiter, chat);

// ── Session Management ────────────────────────────────────────────────────────

/**
 * GET  /api/ai/conversation/sessions          — List admin's sessions
 * POST /api/ai/conversation/sessions          — Create a new empty session
 */
router.get('/sessions', adminReadLimiter, getSessions);
router.post('/sessions', createSession);

/**
 * GET    /api/ai/conversation/sessions/:sessionId         — Get session with messages
 * DELETE /api/ai/conversation/sessions/:sessionId         — Archive session
 * GET    /api/ai/conversation/sessions/:sessionId/export  — Export session history + draft
 */
router.get('/sessions/:sessionId', adminReadLimiter, getSessionById);
router.delete('/sessions/:sessionId', deleteSession);
router.get('/sessions/:sessionId/export', adminReadLimiter, exportSession);

// ── Draft Management from Conversation ───────────────────────────────────────

/**
 * POST /api/ai/conversation/sessions/:sessionId/save-draft   — Save draft (no publish)
 * POST /api/ai/conversation/sessions/:sessionId/publish      — Publish draft to storefront
 */
router.post('/sessions/:sessionId/save-draft', saveSessionDraft);
router.post('/sessions/:sessionId/publish', publishSessionDraft);

export default router;
