// src/context/AuthContext.jsx — Admin authentication context with JWT refresh support
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import {
  clearAuthTokens,
  getAccessToken,
  getRefreshToken,
  setAuthTokens,
} from '../api/axios'
import { getAdminProfile, loginAdmin, logoutAdmin } from '../api/adminApi'

const ALLOWED_ROLES = ['ADMIN', 'STAFF']

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)
  // Prevents double-initialization in React.StrictMode
  const initialized = useRef(false)

  /**
   * Verify the stored tokens against GET /auth/me.
   * - If no tokens exist → clear state immediately (no network call).
   * - If the call fails (expired / revoked) → clear tokens silently.
   * - If the user role isn't ADMIN or STAFF → clear tokens and reject.
   */
  const checkSession = useCallback(async () => {
    const token   = getAccessToken()
    const refresh = getRefreshToken()

    if (!token && !refresh) {
      setUser(null)
      setLoading(false)
      return
    }

    try {
      const res    = await getAdminProfile()
      const profile = res.data?.data || null

      if (!profile || !ALLOWED_ROLES.includes(profile.role)) {
        // Unknown role or missing profile → boot out
        clearAuthTokens()
        setUser(null)
      } else {
        setUser(profile)
      }
    } catch {
      // Network error or 401 (axios interceptor already tried refresh once)
      clearAuthTokens()
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (initialized.current) return
    initialized.current = true
    checkSession()
  }, [checkSession])

  /**
   * Sign in with email + password.
   * Returns the user object on success.
   * Throws an error (with a human-readable message) on failure.
   */
  const login = useCallback(async (email, password) => {
    const res = await loginAdmin(email, password)
    const { token, refreshToken, user: loggedUser } = res.data?.data || {}

    if (!token) throw new Error('No authentication token received. Please try again.')
    if (!ALLOWED_ROLES.includes(loggedUser?.role)) {
      clearAuthTokens()
      setUser(null)
      throw new Error('Access denied. This account cannot sign in here.')
    }

    setAuthTokens({ token, refreshToken })
    setUser(loggedUser)
    return loggedUser
  }, [])

  /**
   * Sign out.
   * - Calls POST /auth/logout to revoke the refresh token server-side.
   * - Clears local tokens regardless of network outcome.
   */
  const logout = useCallback(async () => {
    try {
      const refresh = getRefreshToken()
      if (getAccessToken()) {
        await logoutAdmin(refresh || undefined)
      }
    } catch {
      // Ignore network/server errors; always clear local state
    } finally {
      clearAuthTokens()
      setUser(null)
    }
  }, [])

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user && ALLOWED_ROLES.includes(user.role)),
    login,
    logout,
    checkSession,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
