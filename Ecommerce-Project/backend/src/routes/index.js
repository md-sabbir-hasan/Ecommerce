// src/routes/index.js — API v1 root router

import { Router } from 'express';
import healthRouter from './health.routes.js';
import authRouter from './auth.routes.js';

export const apiRouter = Router();

// Mount route groups
apiRouter.use('/health', healthRouter);
apiRouter.use('/auth', authRouter);

// Placeholder routes — will be wired up in later phases
// apiRouter.use('/products',  productRouter);
// apiRouter.use('/orders',    orderRouter);
// apiRouter.use('/customers', customerRouter);
// apiRouter.use('/admin',     adminRouter);
