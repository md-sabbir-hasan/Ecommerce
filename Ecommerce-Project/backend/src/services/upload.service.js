// src/services/upload.service.js — Sharp image optimization + Cloudinary (with local fallback)
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import sharp from 'sharp';
import { v2 as cloudinary } from 'cloudinary';
import { AppError } from '../utils/AppError.js';
import logger from '../utils/logger.js';

const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');

export function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

function configureCloudinary() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

function uploadBufferToCloudinary(buffer, folder = 'ecommerce/products') {
  configureCloudinary();
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        format: 'webp',
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(buffer);
  });
}

/**
 * Compresses image buffer with Sharp (auto-rotate, max 1200x1200, WebP quality 82)
 * and stores it on Cloudinary if configured, or local /uploads directory otherwise.
 */
export async function processAndUploadImage(file, req) {
  if (!file || !file.buffer) {
    throw new AppError('No image file provided', 400);
  }

  let processed;
  try {
    processed = await sharp(file.buffer)
      .rotate()
      .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });
  } catch {
    throw new AppError('Invalid or corrupted image file', 400);
  }

  const { data: optimizedBuffer, info } = processed;

  if (isCloudinaryConfigured()) {
    const result = await uploadBufferToCloudinary(optimizedBuffer);
    return {
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width || info.width,
      height: result.height || info.height,
      format: 'webp',
      size: optimizedBuffer.length,
      provider: 'cloudinary',
    };
  }

  // Local fallback so uploads work in local development before Cloudinary keys are added
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.webp`;
  const targetPath = path.join(UPLOAD_DIR, filename);
  await fs.writeFile(targetPath, optimizedBuffer);

  const origin = `${req.protocol}://${req.get('host')}`;
  logger.info(`📷 Image saved locally (Cloudinary not configured): /uploads/${filename}`);

  return {
    url: `${origin}/uploads/${filename}`,
    publicId: filename,
    width: info.width,
    height: info.height,
    format: 'webp',
    size: optimizedBuffer.length,
    provider: 'local',
  };
}
