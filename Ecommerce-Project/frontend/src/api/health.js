// src/api/health.js — Health check API calls
import api from './axios'

export const checkHealth = () => api.get('/health')
export const checkDetailedHealth = () => api.get('/health/detailed')
