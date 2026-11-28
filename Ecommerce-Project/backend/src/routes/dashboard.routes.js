// src/routes/dashboard.routes.js
import { Router } from 'express';
import { getOverview } from '../controllers/dashboard.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { adminReadLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.get('/', authenticate, authorize('ADMIN', 'STAFF'), adminReadLimiter, getOverview);

export default router;
