// src/routes/product.routes.js
import { Router } from 'express';
import {
  listProducts,
  listAdminProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  updateProductStatus,
  deleteProduct,
} from '../controllers/product.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { adminReadLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// Admin listing (must be before /:slug)
router.get('/admin', authenticate, authorize('ADMIN', 'STAFF'), adminReadLimiter, listAdminProducts);

// Public
router.get('/', listProducts);
router.get('/:slug', getProductBySlug);

// Admin
router.post('/', authenticate, authorize('ADMIN', 'STAFF'), createProduct);
router.put('/:id', authenticate, authorize('ADMIN', 'STAFF'), updateProduct);
router.patch('/:id/status', authenticate, authorize('ADMIN', 'STAFF'), updateProductStatus);
router.delete('/:id', authenticate, authorize('ADMIN'), deleteProduct);

export default router;
