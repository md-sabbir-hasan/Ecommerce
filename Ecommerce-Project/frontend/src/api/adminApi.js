// src/api/adminApi.js — Centralized API helpers for Admin Dashboard
import api from './axios'

// Auth
export const loginAdmin = (email, password) => api.post('/auth/login', { email, password })
export const logoutAdmin = (refreshToken) => api.post('/auth/logout', { refreshToken })
export const getAdminProfile = () => api.get('/auth/me')

// Dashboard
export const getDashboardOverview = () => api.get('/dashboard')

// Orders
export const getAdminOrders = (params = {}) => api.get('/orders', { params })
export const getAdminOrderById = (id) => api.get(`/orders/${id}`)
export const updateOrderStatus = (id, payload) => api.patch(`/orders/${id}/status`, payload)
export const updateOrderPaymentStatus = (id, paymentStatus) =>
  api.patch(`/orders/${id}/payment-status`, { paymentStatus })
export const cancelOrder = (id, note) => api.patch(`/orders/${id}/cancel`, { note })
export const dispatchOrderCourier = (id, payload = { provider: 'STEADFAST', markShipped: true }) =>
  api.post(`/orders/${id}/courier/dispatch`, payload)
export const syncOrderCourierStatus = (id) => api.get(`/orders/${id}/courier/status`)
export const getCourierBalance = (provider = 'STEADFAST') =>
  api.get('/orders/courier/balance', { params: { provider } })

export const assignOrders = (payload) => api.post('/orders/assign', payload)

// Staff (ADMIN only)
export const getStaffList = () => api.get('/users/staff')
export const createStaffMember = (payload) => api.post('/users/staff', payload)
export const updateStaffMember = (id, payload) => api.patch(`/users/staff/${id}`, payload)

// Products & Categories
export const getAdminProducts = (params = {}) => api.get('/products/admin', { params })
export const createProduct = (payload) => api.post('/products', payload)
export const updateProduct = (id, payload) => api.put(`/products/${id}`, payload)
export const updateProductStatus = (id, isActive) =>
  api.patch(`/products/${id}/status`, { isActive })
export const deleteProduct = (id) => api.delete(`/products/${id}`)
export const createCategory = (payload) => api.post('/categories', payload)

// Uploads (Sharp + Cloudinary / local fallback)
export const uploadSingleImage = (file) => {
  const formData = new FormData()
  formData.append('image', file)
  return api.post('/uploads/image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 60000,
  })
}

// Customers
export const getAdminCustomers = (params = {}) => api.get('/customers', { params })
export const getAdminCustomerById = (id) => api.get(`/customers/${id}`)
export const updateCustomer = (id, payload) => api.put(`/customers/${id}`, payload)

// Incomplete Orders
export const getIncompleteOrders = (params = {}, config = {}) =>
  api.get('/incomplete-orders', { params, ...config })
export const getIncompleteOrderById = (id) => api.get(`/incomplete-orders/${id}`)
export const updateIncompleteOrder = (id, payload) =>
  api.patch(`/incomplete-orders/${id}`, payload)
export const convertIncompleteOrder = (id) => api.post(`/incomplete-orders/${id}/convert`)
export const deleteIncompleteOrder = (id) => api.delete(`/incomplete-orders/${id}`)

// Settings & Integrations Status
export const getAdminSettings = () => api.get('/settings')
export const updateAdminSettings = (payload) => api.put('/settings', payload)
export const getIntegrationsStatus = () => api.get('/settings/integrations-status')

// Dynamic Landing Page CMS
export const getAdminLandingPage = () => api.get('/admin/landing-page')
export const updateAdminLandingPage = (payload) => api.put('/admin/landing-page', payload)
export const getLandingRevisions = () => api.get('/admin/landing-page/revisions')
export const getLandingRevision = (id) => api.get(`/admin/landing-page/revisions/${id}`)
export const restoreLandingRevision = (id) => api.post(`/admin/landing-page/revisions/${id}/restore`)
