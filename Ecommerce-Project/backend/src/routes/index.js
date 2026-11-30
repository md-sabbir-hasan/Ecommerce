// src/routes/index.js — API v1 root router
import { Router } from 'express';
import healthRouter from './health.routes.js';
import authRouter from './auth.routes.js';
import productRouter from './product.routes.js';
import categoryRouter from './category.routes.js';
import customerRouter from './customer.routes.js';
import orderRouter from './order.routes.js';
import settingsRouter from './settings.routes.js';
import dashboardRouter from './dashboard.routes.js';
import incompleteOrderRouter from './incompleteOrder.routes.js';
import uploadRouter from './upload.routes.js';
import userRouter from './user.routes.js';
import {
  landingPagePublicRouter,
  landingPageAdminRouter,
} from './landingPage.routes.js';
import aiLandingPageRouter from './aiLandingPage.routes.js';
import aiConversationRouter from './aiConversation.routes.js';

export const apiRouter = Router();

apiRouter.use('/health', healthRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/products', productRouter);
apiRouter.use('/categories', categoryRouter);
apiRouter.use('/customers', customerRouter);
apiRouter.use('/orders', orderRouter);
apiRouter.use('/settings', settingsRouter);
apiRouter.use('/dashboard', dashboardRouter);
apiRouter.use('/incomplete-orders', incompleteOrderRouter);
apiRouter.use('/uploads', uploadRouter);
apiRouter.use('/users', userRouter);
apiRouter.use('/landing-page', landingPagePublicRouter);
apiRouter.use('/admin/landing-page', landingPageAdminRouter);
apiRouter.use('/admin/ai-landing', aiLandingPageRouter);
apiRouter.use('/admin/ai/conversation', aiConversationRouter);
