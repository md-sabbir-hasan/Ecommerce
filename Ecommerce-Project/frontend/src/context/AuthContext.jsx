// src/context/AuthContext.jsx — Admin authentication context with JWT refresh support
import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import {
  clearAuthTokens,
  getAccessToken,
  getRefreshToken,
  setAuthTokens,
} from '../api/axios'
import { getAdminProfile, loginAdmin, logoutAdmin } from '../api/adminApi'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const checkSession = useCallback(async () => {
    const token = getAccessToken()
    const refresh = getRefreshToken()
    if (!token && !refresh) {
      setUser(null)
      setLoading(false)
      return
    }

    try {
      const res = await getAdminProfile()
      setUser(res.data?.data || null)
    } catch {
      clearAuthTokens()
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    checkSession()
  }, [checkSession])

  const login = useCallback(async (email, password) => {
    const res = await loginAdmin(email, password)
    const { token, refreshToken, user: loggedUser } = res.data?.data || {}
    setAuthTokens({ token, refreshToken })
    setUser(loggedUser)
    return loggedUser
  }, [])

  const logout = useCallback(async () => {
    try {
      const refresh = getRefreshToken()
      if (getAccessToken()) {
        await logoutAdmin(refresh || undefined)
      }
    } catch {
      // Ignore logout network errors; clear local tokens regardless
    } finally {
      clearAuthTokens()
      setUser(null)
    }
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        logout,
        checkSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthContext.Provider')
  return ctx
}
