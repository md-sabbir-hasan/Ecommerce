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
router.get('/', authenticate, authorize('ADMIN', 'STAFF'), adminReadLimiter, listIncompleteOrders);
router.get('/:id', authenticate, authorize('ADMIN', 'STAFF'), adminReadLimiter, getIncompleteOrderById);
router.patch('/:id', authenticate, authorize('ADMIN', 'STAFF'), updateIncompleteOrder);
router.post('/:id/convert', authenticate, authorize('ADMIN', 'STAFF'), convertIncompleteOrder);
router.delete('/:id', authenticate, authorize('ADMIN', 'STAFF'), deleteIncompleteOrder);

export default router;
