// src/api/aiLandingPageApi.js — Admin API helpers for Gemini AI Landing Page Builder
import api from './axios'

// ── AI Provider Configuration ────────────────────────────────────────────────

export const getAIConfig = () => api.get('/admin/ai-landing/config')

export const updateAIConfig = (payload) => api.put('/admin/ai-landing/config', payload)

export const deleteAIConfigKey = () => api.delete('/admin/ai-landing/config/key')

export const testAIConnection = (payload = {}) =>
  api.post('/admin/ai-landing/test', payload, { timeout: 60000 })

// ── AI Landing Page Generation & Editing ─────────────────────────────────────

export const generateAILandingPage = (payload) =>
  api.post('/admin/ai-landing/generate', payload, { timeout: 120000 })

export const editAILandingPage = (payload) =>
  api.post('/admin/ai-landing/edit', payload, { timeout: 120000 })

export const regenerateAISection = (payload) =>
  api.post('/admin/ai-landing/regenerate-section', payload, { timeout: 90000 })

// ── AI Generation History ────────────────────────────────────────────────────

export const getAIHistory = (limit = 20) =>
  api.get('/admin/ai-landing/history', { params: { limit } })

export const getAIHistoryItem = (id) =>
  api.get(`/admin/ai-landing/history/${id}`)

export const restoreAIHistoryItem = (id) =>
  api.post(`/admin/ai-landing/history/${id}/restore`)

// ── Server-Side Draft & Explicit Publishing ──────────────────────────────────

export const saveAIDraft = (draft) =>
  api.put('/admin/ai-landing/draft', { draft })

export const publishAIDraft = (draft) =>
  api.post('/admin/ai-landing/publish', draft ? { draft } : {})
