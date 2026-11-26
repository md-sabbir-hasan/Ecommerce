// src/routes/customer.routes.js
import { Router } from 'express';
import {
  createCustomer,
  listCustomers,
  getCustomerById,
  updateCustomer,
} from '../controllers/customer.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

// All customer management endpoints are protected for admin/staff
router.use(authenticate, authorize('ADMIN', 'STAFF'));

router.post('/', createCustomer);
router.get('/', listCustomers);
router.get('/:id', getCustomerById);
router.put('/:id', updateCustomer);

export default router;
