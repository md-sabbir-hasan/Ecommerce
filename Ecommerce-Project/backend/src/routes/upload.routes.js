// src/routes/upload.routes.js
import { Router } from 'express';
import {
  uploadMiddleware,
  uploadSingleImage,
  uploadMultipleImages,
} from '../controllers/upload.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.use(authenticate, authorize('ADMIN', 'STAFF'));

router.post('/image', uploadMiddleware.single('image'), uploadSingleImage);
router.post('/images', uploadMiddleware.array('images', 8), uploadMultipleImages);

export default router;
