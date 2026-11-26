// src/controllers/order.controller.js
import { ApiResponse } from '../utils/ApiResponse.js';
import { validate } from '../utils/validate.js';
import {
  createOrderSchema,
  updateOrderStatusSchema,
  updatePaymentStatusSchema,
  dispatchCourierSchema,
  cancelOrderSchema,
  trackOrderQuerySchema,
} from '../validators/order.validator.js';
import * as orderService from '../services/order.service.js';

export async function createOrder(req, res, next) {
  try {
    const data = validate(createOrderSchema, req.body);
    const order = await orderService.createOrder(data, {
      ipAddress: req.ip,
      userAgent: req.get('user-agent') || null,
    });
    return ApiResponse.created(res, order, 'Order placed successfully');
  } catch (error) {
    next(error);
  }
}

export async function trackOrder(req, res, next) {
  try {
    const { phone } = validate(trackOrderQuerySchema, req.query);
    const order = await orderService.trackOrderByNumber(req.params.orderNumber, phone);
    return ApiResponse.success(res, order, 'Order tracking retrieved');
  } catch (error) {
    next(error);
  }
}

export async function listOrders(req, res, next) {
  try {
    const result = await orderService.listOrders(req.query);
    return ApiResponse.success(res, result, 'Orders retrieved');
  } catch (error) {
    next(error);
  }
}

export async function getOrderById(req, res, next) {
  try {
    const order = await orderService.getOrderById(req.params.id);
    return ApiResponse.success(res, order, 'Order retrieved');
  } catch (error) {
    next(error);
  }
}

export async function updateOrderStatus(req, res, next) {
  try {
    const data = validate(updateOrderStatusSchema, req.body);
    const order = await orderService.updateOrderStatus(req.params.id, data, req.user.id);
    return ApiResponse.success(res, order, 'Order status updated');
  } catch (error) {
    next(error);
  }
}

export async function cancelOrder(req, res, next) {
  try {
    const { note } = validate(cancelOrderSchema, req.body || {});
    const order = await orderService.cancelOrder(req.params.id, note, req.user.id);
    return ApiResponse.success(res, order, 'Order cancelled and stock restored');
  } catch (error) {
    next(error);
  }
}

export async function updatePaymentStatus(req, res, next) {
  try {
    const { paymentStatus } = validate(updatePaymentStatusSchema, req.body);
    const order = await orderService.updateOrderPaymentStatus(req.params.id, paymentStatus);
    return ApiResponse.success(res, order, 'Payment status updated');
  } catch (error) {
    next(error);
  }
}

export async function dispatchCourier(req, res, next) {
  try {
    const data = validate(dispatchCourierSchema, req.body || {});
    const order = await orderService.dispatchOrderToCourier(req.params.id, data, req.user.id);
    return ApiResponse.success(res, order, 'Order dispatched to courier');
  } catch (error) {
    next(error);
  }
}

export async function syncCourierStatus(req, res, next) {
  try {
    const order = await orderService.syncOrderCourierStatus(req.params.id);
    return ApiResponse.success(res, order, 'Courier status synced');
  } catch (error) {
    next(error);
  }
}

export async function getCourierBalance(req, res, next) {
  try {
    const balance = await orderService.checkCourierBalance(req.query.provider || 'STEADFAST');
    return ApiResponse.success(res, balance, 'Courier balance retrieved');
  } catch (error) {
    next(error);
  }
}
