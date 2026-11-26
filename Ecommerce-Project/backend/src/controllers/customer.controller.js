// src/controllers/customer.controller.js
import { ApiResponse } from '../utils/ApiResponse.js';
import { validate } from '../utils/validate.js';
import { createCustomerSchema, updateCustomerSchema } from '../validators/customer.validator.js';
import * as customerService from '../services/customer.service.js';

export async function createCustomer(req, res, next) {
  try {
    const data = validate(createCustomerSchema, req.body);
    const customer = await customerService.createOrGetCustomer(data);
    return ApiResponse.created(res, customer, 'Customer created');
  } catch (error) {
    next(error);
  }
}

export async function listCustomers(req, res, next) {
  try {
    const result = await customerService.listCustomers(req.query);
    return ApiResponse.success(res, result, 'Customers retrieved');
  } catch (error) {
    next(error);
  }
}

export async function getCustomerById(req, res, next) {
  try {
    const customer = await customerService.getCustomerById(req.params.id);
    return ApiResponse.success(res, customer, 'Customer retrieved');
  } catch (error) {
    next(error);
  }
}

export async function updateCustomer(req, res, next) {
  try {
    const data = validate(updateCustomerSchema, req.body);
    const customer = await customerService.updateCustomer(req.params.id, data);
    return ApiResponse.success(res, customer, 'Customer updated');
  } catch (error) {
    next(error);
  }
}
