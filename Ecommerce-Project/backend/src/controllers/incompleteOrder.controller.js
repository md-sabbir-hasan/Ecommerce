// src/controllers/incompleteOrder.controller.js
import { ApiResponse } from '../utils/ApiResponse.js';
import { validate } from '../utils/validate.js';
import {
  upsertIncompleteOrderSchema,
  updateIncompleteOrderSchema,
} from '../validators/incompleteOrder.validator.js';
import * as incompleteOrderService from '../services/incompleteOrder.service.js';

export async function captureIncompleteOrder(req, res, next) {
  try {
    const data = validate(upsertIncompleteOrderSchema, req.body);
    const record = await incompleteOrderService.upsertIncompleteOrder(data, {
      ipAddress: req.ip,
      userAgent: req.get('user-agent') || null,
    });
    return ApiResponse.success(res, record, 'Checkout draft captured');
  } catch (error) {
    next(error);
  }
}

export async function listIncompleteOrders(req, res, next) {
  try {
    const result = await incompleteOrderService.listIncompleteOrders(req.query);
    return ApiResponse.success(res, result, 'Incomplete orders retrieved');
  } catch (error) {
    next(error);
  }
}

export async function getIncompleteOrderById(req, res, next) {
  try {
    const record = await incompleteOrderService.getIncompleteOrderById(req.params.id);
    return ApiResponse.success(res, record, 'Incomplete order retrieved');
  } catch (error) {
    next(error);
  }
}

export async function updateIncompleteOrder(req, res, next) {
  try {
    const data = validate(updateIncompleteOrderSchema, req.body);
    const updated = await incompleteOrderService.updateIncompleteOrder(req.params.id, data);
    return ApiResponse.success(res, updated, 'Incomplete order updated');
  } catch (error) {
    next(error);
  }
}

export async function convertIncompleteOrder(req, res, next) {
  try {
    const order = await incompleteOrderService.convertIncompleteOrderToOrder(req.params.id);
    return ApiResponse.created(res, order, 'Incomplete order converted to live order');
  } catch (error) {
    next(error);
  }
}

export async function deleteIncompleteOrder(req, res, next) {
  try {
    const result = await incompleteOrderService.deleteIncompleteOrder(req.params.id);
    return ApiResponse.success(res, result, 'Incomplete order deleted');
  } catch (error) {
    next(error);
  }
}
