// src/routes/category.routes.js
import { Router } from 'express';
import { listCategories, createCategory } from '../controllers/product.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/', listCategories);
router.post('/', authenticate, authorize('ADMIN', 'STAFF'), createCategory);

export default router;
