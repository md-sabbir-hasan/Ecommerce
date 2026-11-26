// src/api/axios.js — Axios instance with automatic JWT refresh & request queuing
import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1'

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
})

const refreshClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

export function getAccessToken() {
  return localStorage.getItem('auth_token')
}

export function getRefreshToken() {
  return localStorage.getItem('refresh_token')
}

export function setAuthTokens({ token, refreshToken }) {
  if (token) localStorage.setItem('auth_token', token)
  if (refreshToken) localStorage.setItem('refresh_token', refreshToken)
}

export function clearAuthTokens() {
  localStorage.removeItem('auth_token')
  localStorage.removeItem('refresh_token')
}

api.interceptors.request.use(
  (config) => {
    const token = getAccessToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

let isRefreshing = false
let failedQueue = []

function processQueue(error, token = null) {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error)
    else prom.resolve(token)
  })
  failedQueue = []
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    const status = error.response?.status
    const requestUrl = originalRequest?.url || ''

    const isAuthRoute =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/refresh')

    if (status === 401 && !originalRequest?._retry && !isAuthRoute) {
      const storedRefresh = getRefreshToken()
      if (!storedRefresh) {
        clearAuthTokens()
        if (
          window.location.pathname.startsWith('/admin') &&
          !window.location.pathname.startsWith('/admin/login')
        ) {
          window.location.href = '/admin/login'
        }
        return Promise.reject(error)
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        }).then((newToken) => {
          originalRequest.headers.Authorization = `Bearer ${newToken}`
          return api(originalRequest)
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const res = await refreshClient.post('/auth/refresh', {
          refreshToken: storedRefresh,
        })
        const { token, refreshToken } = res.data?.data || {}
        if (!token) throw new Error('No token returned during refresh')

        setAuthTokens({ token, refreshToken })
        processQueue(null, token)
        originalRequest.headers.Authorization = `Bearer ${token}`
        return api(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError, null)
        clearAuthTokens()
        if (
          window.location.pathname.startsWith('/admin') &&
          !window.location.pathname.startsWith('/admin/login')
        ) {
          window.location.href = '/admin/login'
        }
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

export default api
