// src/routes/settings.routes.js
import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/settings.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, authorize('ADMIN', 'STAFF'), getSettings);
router.put('/', authenticate, authorize('ADMIN'), updateSettings);

export default router;
