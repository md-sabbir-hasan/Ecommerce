// src/routes/landingPage.routes.js
import { Router } from 'express';
import {
  getPublicLandingPage,
  getAdminLandingPage,
  updateAdminLandingPage,
  listAdminLandingRevisions,
  getAdminLandingRevision,
  restoreAdminLandingRevision,
} from '../controllers/landingPage.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { adminReadLimiter } from '../middleware/rateLimiter.js';

export const landingPagePublicRouter = Router();
landingPagePublicRouter.get('/', getPublicLandingPage);

export const landingPageAdminRouter = Router();
landingPageAdminRouter.use(authenticate, authorize('ADMIN'));
landingPageAdminRouter.get('/', adminReadLimiter, getAdminLandingPage);
landingPageAdminRouter.put('/', updateAdminLandingPage);
landingPageAdminRouter.get('/revisions', adminReadLimiter, listAdminLandingRevisions);
landingPageAdminRouter.get('/revisions/:id', adminReadLimiter, getAdminLandingRevision);
landingPageAdminRouter.post('/revisions/:id/restore', restoreAdminLandingRevision);
