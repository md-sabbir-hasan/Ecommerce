// src/components/admin/ProtectedRoute.jsx
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import LoadingSpinner from '../common/LoadingSpinner'

/**
 * Guards admin routes.
 * - While session is loading → shows a full-page spinner.
 * - If not authenticated → redirects to /admin/login (preserving `from` for
 *   post-login redirect).
 * - If authenticated but wrong role → bounces to storefront home.
 *
 * Default: only ADMIN role is permitted. Pass roles={['ADMIN','STAFF']} to allow staff.
 * Pass `fallback` (e.g. '/admin/orders') to send a signed-in user with the wrong
 * role to that page instead of the storefront.
 */
export default function ProtectedRoute({ children, roles = ['ADMIN'], fallback = '/' }) {
  const { user, loading, isAuthenticated } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-emerald-500 flex items-center justify-center animate-pulse">
          <svg className="h-6 w-6 text-slate-900" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.955 11.955 0 003 10c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
          </svg>
        </div>
        <p className="text-sm text-slate-400 font-medium">Verifying admin session…</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />
  }

  if (roles.length > 0 && !roles.includes(user?.role)) {
    // Wrong role — bounce
    return <Navigate to={fallback} replace />
  }

  return children
}
