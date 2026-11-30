// src/routes/incompleteOrder.routes.js
import { Router } from 'express';
import {
  captureIncompleteOrder,
  listIncompleteOrders,
  getIncompleteOrderById,
  updateIncompleteOrder,
  convertIncompleteOrder,
  deleteIncompleteOrder,
} from '../controllers/incompleteOrder.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { adminReadLimiter, incompleteOrderLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// Public debounced draft capture from checkout form
router.post('/', incompleteOrderLimiter, captureIncompleteOrder);

// Admin follow-up management
router.get('/', authenticate, authorize('ADMIN'), adminReadLimiter, listIncompleteOrders);
router.get('/:id', authenticate, authorize('ADMIN'), adminReadLimiter, getIncompleteOrderById);
router.patch('/:id', authenticate, authorize('ADMIN'), updateIncompleteOrder);
router.post('/:id/convert', authenticate, authorize('ADMIN'), convertIncompleteOrder);
router.delete('/:id', authenticate, authorize('ADMIN'), deleteIncompleteOrder);

export default router;
