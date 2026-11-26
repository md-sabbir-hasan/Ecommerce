// src/routes/auth.routes.js — Authentication endpoints (skeleton)

import { Router } from 'express';
import { login, getMe } from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// POST /api/v1/auth/login
router.post('/login', login);

// GET /api/v1/auth/me  (protected)
router.get('/me', authenticate, getMe);

export default router;
