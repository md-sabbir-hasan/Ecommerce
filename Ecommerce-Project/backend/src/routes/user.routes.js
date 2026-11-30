// src/routes/user.routes.js — Staff management (ADMIN only)
import { Router } from 'express';
import { listStaff, createStaff, updateStaff } from '../controllers/user.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { adminReadLimiter } from '../middleware/rateLimiter.js';

const router = Router();
router.use(authenticate, authorize('ADMIN'));

router.get('/staff', adminReadLimiter, listStaff);
router.post('/staff', createStaff);
router.patch('/staff/:id', updateStaff);

export default router;
