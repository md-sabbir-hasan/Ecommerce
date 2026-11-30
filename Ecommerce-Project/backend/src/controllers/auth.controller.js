// src/controllers/auth.controller.js
import { ApiResponse } from '../utils/ApiResponse.js';
import { validate } from '../utils/validate.js';
import { loginSchema, refreshSchema, logoutSchema } from '../validators/auth.validator.js';
import {
  loginUser,
  refreshAuthToken,
  logoutUser,
  getUserProfile,
} from '../services/auth.service.js';

export async function login(req, res, next) {
  try {
    const data = validate(loginSchema, req.body);
    const result = await loginUser(data);
    return ApiResponse.success(res, result, 'Login successful');
  } catch (error) {
    next(error);
  }
}

export async function refresh(req, res, next) {
  try {
    const { refreshToken } = validate(refreshSchema, req.body);
    const result = await refreshAuthToken(refreshToken);
    return ApiResponse.success(res, result, 'Token refreshed successfully');
  } catch (error) {
    next(error);
  }
}

export async function logout(req, res, next) {
  try {
    const { refreshToken } = validate(logoutSchema, req.body || {});
    await logoutUser(req.user.id, refreshToken);
    return ApiResponse.success(res, null, 'Logged out successfully');
  } catch (error) {
    next(error);
  }
}

export async function getMe(req, res, next) {
  try {
    const profile = await getUserProfile(req.user.id);
    return ApiResponse.success(res, profile, 'User profile retrieved');
  } catch (error) {
    next(error);
  }
}
