// src/controllers/user.controller.js
import { ApiResponse } from '../utils/ApiResponse.js';
import { validate } from '../utils/validate.js';
import { createStaffSchema, updateStaffSchema } from '../validators/user.validator.js';
import * as userService from '../services/user.service.js';

export async function listStaff(req, res, next) {
  try {
    return ApiResponse.success(res, await userService.listStaff(), 'Staff retrieved');
  } catch (error) {
    next(error);
  }
}

export async function createStaff(req, res, next) {
  try {
    const data = validate(createStaffSchema, req.body);
    return ApiResponse.created(res, await userService.createStaff(data), 'Staff account created');
  } catch (error) {
    next(error);
  }
}

export async function updateStaff(req, res, next) {
  try {
    const data = validate(updateStaffSchema, req.body);
    return ApiResponse.success(res, await userService.updateStaff(req.params.id, data), 'Staff updated');
  } catch (error) {
    next(error);
  }
}
