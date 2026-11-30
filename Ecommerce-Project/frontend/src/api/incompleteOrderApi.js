// src/api/incompleteOrderApi.js
import api from './axios'

const SESSION_KEY = 'checkout_draft_session_id'

export function getDraftSessionId() {
  let sid = localStorage.getItem(SESSION_KEY)
  if (!sid) {
    sid =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `sess_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
    localStorage.setItem(SESSION_KEY, sid)
  }
  return sid
}

export function resetDraftSessionId() {
  localStorage.removeItem(SESSION_KEY)
}

export const captureIncompleteOrder = (payload) => api.post('/incomplete-orders', payload)
