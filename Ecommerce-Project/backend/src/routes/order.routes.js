// src/routes/order.routes.js
import { Router } from 'express';
import {
  createOrder,
  trackOrder,
  listOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
} from '../controllers/order.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { trackingLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// Public
router.post('/', createOrder);
router.get('/track/:orderNumber', trackingLimiter, trackOrder);

// Admin
router.get('/', authenticate, authorize('ADMIN', 'STAFF'), listOrders);
router.get('/:id', authenticate, authorize('ADMIN', 'STAFF'), getOrderById);
router.patch('/:id/status', authenticate, authorize('ADMIN', 'STAFF'), updateOrderStatus);
router.patch('/:id/cancel', authenticate, authorize('ADMIN', 'STAFF'), cancelOrder);

export default router;
