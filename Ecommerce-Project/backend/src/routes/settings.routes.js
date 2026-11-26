// src/routes/settings.routes.js
import { Router } from 'express';
import {
  getPublicSettings,
  getSettings,
  updateSettings,
  getIntegrationsStatus,
} from '../controllers/settings.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { adminReadLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.get('/public', getPublicSettings);
router.get('/integrations-status', authenticate, authorize('ADMIN', 'STAFF'), adminReadLimiter, getIntegrationsStatus);
router.get('/', authenticate, authorize('ADMIN', 'STAFF'), adminReadLimiter, getSettings);
router.put('/', authenticate, authorize('ADMIN'), updateSettings);

export default router;
