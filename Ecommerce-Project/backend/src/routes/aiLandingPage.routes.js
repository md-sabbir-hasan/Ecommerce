// src/routes/aiLandingPage.routes.js
import { Router } from 'express';
import {
  getAIConfig,
  updateAIConfig,
  deleteAIConfigKey,
  testAIConnection,
  generateAILandingPage,
  editAILandingPage,
  regenerateAISection,
  getAIHistory,
  getAIHistoryItem,
  restoreAIHistoryItem,
  saveAIDraft,
  publishAIDraft,
} from '../controllers/aiLandingPage.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { adminReadLimiter, aiLandingLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.use(authenticate, authorize('ADMIN'));

router.get('/config', adminReadLimiter, getAIConfig);
router.put('/config', updateAIConfig);
router.delete('/config/key', deleteAIConfigKey);
router.post('/test', aiLandingLimiter, testAIConnection);
router.post('/generate', aiLandingLimiter, generateAILandingPage);
router.post('/edit', aiLandingLimiter, editAILandingPage);
router.post('/regenerate-section', aiLandingLimiter, regenerateAISection);

router.get('/history', adminReadLimiter, getAIHistory);
router.get('/history/:id', adminReadLimiter, getAIHistoryItem);
router.post('/history/:id/restore', restoreAIHistoryItem);

router.put('/draft', saveAIDraft);
router.post('/publish', publishAIDraft);

export default router;
