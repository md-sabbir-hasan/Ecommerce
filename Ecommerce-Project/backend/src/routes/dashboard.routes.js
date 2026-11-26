// src/routes/dashboard.routes.js
import { Router } from 'express';
import { getOverview } from '../controllers/dashboard.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, authorize('ADMIN', 'STAFF'), getOverview);

export default router;
