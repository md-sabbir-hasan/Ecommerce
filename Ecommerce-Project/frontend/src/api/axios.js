// src/api/axios.js — Axios instance with automatic JWT refresh & request queuing
import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1'

/** Primary API client — all authenticated requests go through this */
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
})

/**
 * Dedicated client for token refresh requests.
 * Uses a shorter timeout and no auth interceptor so refresh calls never loop.
 */
const refreshClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

// ─── Token helpers (localStorage) ─────────────────────────────────────────────

export function getAccessToken()  { return localStorage.getItem('auth_token') }
export function getRefreshToken() { return localStorage.getItem('refresh_token') }

export function setAuthTokens({ token, refreshToken }) {
  if (token)        localStorage.setItem('auth_token', token)
  if (refreshToken) localStorage.setItem('refresh_token', refreshToken)
}

export function clearAuthTokens() {
  localStorage.removeItem('auth_token')
  localStorage.removeItem('refresh_token')
}

// ─── Request interceptor: attach Bearer token ──────────────────────────────

api.interceptors.request.use(
  (config) => {
    const token = getAccessToken()
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  },
  (error) => Promise.reject(error)
)

// ─── Response interceptor: 401 → refresh → retry ──────────────────────────

let isRefreshing = false
/** @type {Array<{resolve: (token: string)=>void, reject: (err: unknown)=>void}>} */
let pendingQueue = []

function flushQueue(error, token = null) {
  pendingQueue.forEach((cb) => (error ? cb.reject(error) : cb.resolve(token)))
  pendingQueue = []
}

function redirectToLogin() {
  const path = window.location.pathname
  if (path.startsWith('/admin') && path !== '/admin/login') {
    // Replace history entry so "back" doesn't loop
    window.location.replace('/admin/login')
  }
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config
    const status   = error.response?.status
    const url      = original?.url || ''

    // Only intercept 401s that are not from auth endpoints themselves,
    // and only once per request (guard with _retry flag).
    const isAuthEndpoint =
      url.includes('/auth/login') ||
      url.includes('/auth/refresh') ||
      url.includes('/auth/logout')

    if (status !== 401 || isAuthEndpoint || original?._retry) {
      return Promise.reject(error)
    }

    const storedRefresh = getRefreshToken()
    if (!storedRefresh) {
      clearAuthTokens()
      redirectToLogin()
      return Promise.reject(error)
    }

    // If a refresh is already in flight, queue this request until it finishes
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        pendingQueue.push({ resolve, reject })
      })
        .then((newToken) => {
          original.headers.Authorization = `Bearer ${newToken}`
          return api(original)
        })
        .catch((err) => Promise.reject(err))
    }

    // Start a refresh cycle
    original._retry = true
    isRefreshing = true

    try {
      const res = await refreshClient.post('/auth/refresh', {
        refreshToken: storedRefresh,
      })
      const { token, refreshToken: newRefresh } = res.data?.data || {}

      if (!token) throw new Error('Empty token returned from refresh')

      setAuthTokens({ token, refreshToken: newRefresh })
      flushQueue(null, token)

      original.headers.Authorization = `Bearer ${token}`
      return api(original)
    } catch (refreshError) {
      flushQueue(refreshError, null)
      clearAuthTokens()
      redirectToLogin()
      return Promise.reject(refreshError)
    } finally {
      isRefreshing = false
    }
  }
)

export default api
