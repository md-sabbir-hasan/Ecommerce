// src/routes/landingPage.routes.js
import { Router } from 'express';
import {
  getPublicLandingPage,
  getAdminLandingPage,
  updateAdminLandingPage,
} from '../controllers/landingPage.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { adminReadLimiter } from '../middleware/rateLimiter.js';

export const landingPagePublicRouter = Router();
landingPagePublicRouter.get('/', getPublicLandingPage);

export const landingPageAdminRouter = Router();
landingPageAdminRouter.use(authenticate, authorize('ADMIN'));
landingPageAdminRouter.get('/', adminReadLimiter, getAdminLandingPage);
landingPageAdminRouter.put('/', updateAdminLandingPage);
