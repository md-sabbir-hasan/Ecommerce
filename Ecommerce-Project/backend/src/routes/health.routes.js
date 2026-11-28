// src/routes/health.routes.js — Health check endpoints

import { Router } from 'express';
import { getHealth, getDetailedHealth } from '../controllers/health.controller.js';

const router = Router();

// GET /api/v1/health
router.get('/', getHealth);

// GET /api/v1/health/detailed
router.get('/detailed', getDetailedHealth);

export default router;
