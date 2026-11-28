// src/api/orderApi.js
import api from './axios'

export const placeOrder = (payload) => api.post('/orders', payload)
export const trackOrder = (orderNumber, phone) =>
  api.get(`/orders/track/${encodeURIComponent(orderNumber)}`, {
    params: { phone },
  })
