// src/controllers/product.controller.js
import { ApiResponse } from '../utils/ApiResponse.js';
import { validate } from '../utils/validate.js';
import {
  createProductSchema,
  updateProductSchema,
  productStatusSchema,
  createCategorySchema,
} from '../validators/product.validator.js';
import * as productService from '../services/product.service.js';

export async function listProducts(req, res, next) {
  try {
    const query = { ...req.query, includeInactive: 'false' };
    delete query.isActive;
    const result = await productService.listProducts(query);
    return ApiResponse.success(res, result, 'Products retrieved');
  } catch (error) {
    next(error);
  }
}

export async function listAdminProducts(req, res, next) {
  try {
    const query = {
      ...req.query,
      includeInactive: req.query.includeInactive ?? 'true',
      includeInactiveVariants: 'true',
    };
    const result = await productService.listProducts(query);
    return ApiResponse.success(res, result, 'Admin products retrieved');
  } catch (error) {
    next(error);
  }
}

export async function getProductBySlug(req, res, next) {
  try {
    const product = await productService.getProductBySlug(req.params.slug);
    return ApiResponse.success(res, product, 'Product retrieved');
  } catch (error) {
    next(error);
  }
}

export async function listCategories(req, res, next) {
  try {
    const categories = await productService.listCategories();
    return ApiResponse.success(res, categories, 'Categories retrieved');
  } catch (error) {
    next(error);
  }
}

export async function createCategory(req, res, next) {
  try {
    const data = validate(createCategorySchema, req.body);
    const category = await productService.createCategory(data);
    return ApiResponse.created(res, category, 'Category created');
  } catch (error) {
    next(error);
  }
}

export async function createProduct(req, res, next) {
  try {
    const data = validate(createProductSchema, req.body);
    const product = await productService.createProduct(data);
    return ApiResponse.created(res, product, 'Product created');
  } catch (error) {
    next(error);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const data = validate(updateProductSchema, req.body);
    const product = await productService.updateProduct(req.params.id, data);
    return ApiResponse.success(res, product, 'Product updated');
  } catch (error) {
    next(error);
  }
}

export async function updateProductStatus(req, res, next) {
  try {
    const { isActive } = validate(productStatusSchema, req.body);
    const product = await productService.updateProductStatus(req.params.id, isActive);
    return ApiResponse.success(res, product, 'Product status updated');
  } catch (error) {
    next(error);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const result = await productService.deleteProduct(req.params.id);
    return ApiResponse.success(res, result, 'Product deactivated');
  } catch (error) {
    next(error);
  }
}
