// src/controllers/upload.controller.js
import multer from 'multer';
import { ApiResponse } from '../utils/ApiResponse.js';
import { AppError } from '../utils/AppError.js';
import { processAndUploadImage } from '../services/upload.service.js';

const ALLOWED_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']);

export const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max before Sharp optimization
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIMES.has(file.mimetype)) {
      return cb(new AppError('Unsupported image format. Allowed: JPG, PNG, WebP, AVIF', 400));
    }
    cb(null, true);
  },
});

export async function uploadSingleImage(req, res, next) {
  try {
    const result = await processAndUploadImage(req.file, req);
    return ApiResponse.created(res, result, 'Image uploaded and compressed successfully');
  } catch (error) {
    next(error);
  }
}

export async function uploadMultipleImages(req, res, next) {
  try {
    const files = req.files || [];
    if (files.length === 0) {
      throw new AppError('At least one image file is required', 400);
    }
    const results = await Promise.all(files.map((f) => processAndUploadImage(f, req)));
    return ApiResponse.created(res, results, `${results.length} image(s) uploaded successfully`);
  } catch (error) {
    next(error);
  }
}
