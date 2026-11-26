// src/routes/index.js — API v1 root router
import { Router } from 'express';
import healthRouter from './health.routes.js';
import authRouter from './auth.routes.js';
import productRouter from './product.routes.js';
import categoryRouter from './category.routes.js';
import customerRouter from './customer.routes.js';
import orderRouter from './order.routes.js';
import settingsRouter from './settings.routes.js';

export const apiRouter = Router();

apiRouter.use('/health', healthRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/products', productRouter);
apiRouter.use('/categories', categoryRouter);
apiRouter.use('/customers', customerRouter);
apiRouter.use('/orders', orderRouter);
apiRouter.use('/settings', settingsRouter);
