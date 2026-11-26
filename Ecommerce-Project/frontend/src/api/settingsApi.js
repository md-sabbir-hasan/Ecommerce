// src/api/settingsApi.js
import api from './axios'

export const getPublicSettings = () => api.get('/settings/public')
