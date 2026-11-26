// src/controllers/health.controller.js

import prisma from '../database/client.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export async function getHealth(req, res) {
  return ApiResponse.success(res, {
    status: 'ok',
    service: 'ecommerce-api',
    version: process.env.npm_package_version || '1.0.0',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
}

export async function getDetailedHealth(req, res, next) {
  try {
    // Check DB connectivity
    await prisma.$queryRaw`SELECT 1`;
    const dbStatus = 'connected';

    return ApiResponse.success(res, {
      status: 'ok',
      service: 'ecommerce-api',
      version: process.env.npm_package_version || '1.0.0',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
      uptime: `${Math.floor(process.uptime())}s`,
      database: { status: dbStatus },
      memory: {
        heapUsed: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB`,
        heapTotal: `${Math.round(process.memoryUsage().heapTotal / 1024 / 1024)}MB`,
      },
    });
  } catch (error) {
    return ApiResponse.success(
      res,
      {
        status: 'degraded',
        database: { status: 'disconnected', error: error.message },
      },
      'Service degraded',
      503
    );
  }
}
