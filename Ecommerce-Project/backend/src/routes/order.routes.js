// src/routes/order.routes.js
import { Router } from 'express';
import {
  createOrder,
  trackOrder,
  listOrders,
  getOrderById,
  updateOrderStatus,
  updatePaymentStatus,
  dispatchCourier,
  syncCourierStatus,
  getCourierBalance,
  cancelOrder,
} from '../controllers/order.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { orderLimiter, trackingLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// Public
router.post('/', orderLimiter, createOrder);
router.get('/track/:orderNumber', trackingLimiter, trackOrder);

// Admin courier utility (must be before /:id)
router.get('/courier/balance', authenticate, authorize('ADMIN', 'STAFF'), getCourierBalance);

// Admin
router.get('/', authenticate, authorize('ADMIN', 'STAFF'), listOrders);
router.get('/:id', authenticate, authorize('ADMIN', 'STAFF'), getOrderById);
router.patch('/:id/status', authenticate, authorize('ADMIN', 'STAFF'), updateOrderStatus);
router.patch('/:id/payment-status', authenticate, authorize('ADMIN', 'STAFF'), updatePaymentStatus);
router.post('/:id/courier/dispatch', authenticate, authorize('ADMIN', 'STAFF'), dispatchCourier);
router.get('/:id/courier/status', authenticate, authorize('ADMIN', 'STAFF'), syncCourierStatus);
router.patch('/:id/cancel', authenticate, authorize('ADMIN', 'STAFF'), cancelOrder);

export default router;
