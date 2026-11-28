// src/controllers/dashboard.controller.js
import { ApiResponse } from '../utils/ApiResponse.js';
import { getDashboardOverview } from '../services/dashboard.service.js';

export async function getOverview(req, res, next) {
  try {
    const overview = await getDashboardOverview();
    return ApiResponse.success(res, overview, 'Dashboard overview retrieved');
  } catch (error) {
    next(error);
  }
}
