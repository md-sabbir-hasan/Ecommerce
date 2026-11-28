// src/api/landingPageApi.js
import api from './axios'

export const getPublicLandingPage = (config = {}) => api.get('/landing-page', config)
