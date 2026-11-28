// src/routes/customer.routes.js
import { Router } from 'express';
import {
  createCustomer,
  listCustomers,
  getCustomerById,
  updateCustomer,
} from '../controllers/customer.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { adminReadLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// All customer management endpoints are protected for admin/staff
router.use(authenticate, authorize('ADMIN', 'STAFF'));

router.post('/', createCustomer);
router.get('/', adminReadLimiter, listCustomers);
router.get('/:id', adminReadLimiter, getCustomerById);
router.put('/:id', updateCustomer);

export default router;
