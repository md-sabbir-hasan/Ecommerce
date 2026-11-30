// src/pages/admin/AdminLoginPage.jsx — Admin & Staff Sign-In Page
import { useEffect, useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { getErrorMessage } from '../../utils/formatters'

export default function AdminLoginPage() {
  const { isAuthenticated, loading, login, user: currentUser } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const homeFor = (role) => (role === 'STAFF' ? '/admin/orders' : '/admin/dashboard')
  const from = location.state?.from?.pathname || homeFor(currentUser?.role)

  const [email, setEmail]           = useState('')
  const [password, setPassword]     = useState('')
  const [showPass, setShowPass]     = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError]           = useState(null)
  const [capsLock, setCapsLock]     = useState(false)
  const emailRef                    = useRef(null)

  // Auto-focus email field on mount
  useEffect(() => {
    emailRef.current?.focus()
  }, [])

  // If session is still loading, show nothing (ProtectedRoute handles the
  // full-page loading state; here we just avoid a flash)
  if (loading) return null

  // Already authenticated → go to intended destination
  if (isAuthenticated) {
    return <Navigate to={from} replace />
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (submitting) return
    setError(null)
    setSubmitting(true)
    try {
      const user = await login(email.trim().toLowerCase(), password)
      navigate(location.state?.from?.pathname || homeFor(user?.role), { replace: true })
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid email or password. Please try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-900 flex flex-col items-center justify-center px-4 py-10 sm:py-16">
      {/* Background grid pattern */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,.03) 1px,transparent 1px), linear-gradient(90deg,rgba(255,255,255,.03) 1px,transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <div className="relative w-full max-w-md">
        {/* Logo / Brand strip */}
        <div className="flex flex-col items-center mb-8 select-none">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500 flex items-center justify-center shadow-xl shadow-emerald-500/30 mb-4">
            <ShieldCheck className="h-7 w-7 text-white" strokeWidth={2} />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Sign in</h1>
          <p className="text-sm text-slate-400 mt-1">Admin &amp; staff access</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl shadow-black/40 border border-slate-200/10 overflow-hidden">
          {/* Top accent bar */}
          <div className="h-1 w-full bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500" />

          <div className="px-6 sm:px-8 py-8 space-y-6">
            {/* Error banner */}
            {error && (
              <div
                id="login-error"
                role="alert"
                className="rounded-lg bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700 font-medium flex items-start gap-2"
              >
                <Lock className="h-4 w-4 shrink-0 mt-0.5 text-rose-500" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-5" aria-describedby={error ? 'login-error' : undefined}>
              {/* Email */}
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-sm font-semibold text-slate-700 mb-1.5"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                  <input
                    ref={emailRef}
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="username"
                    inputMode="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setError(null) }}
                    placeholder="you@example.com"
                    disabled={submitting}
                    aria-invalid={Boolean(error)}
                    className="input-field py-3 pl-10 focus:ring-2 focus:ring-emerald-500 disabled:opacity-60 disabled:cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-sm font-semibold text-slate-700 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                  <input
                    id="admin-password"
                    type={showPass ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setError(null) }}
                    onKeyUp={(e) => setCapsLock(e.getModifierState?.('CapsLock') || false)}
                    onBlur={() => setCapsLock(false)}
                    placeholder="Enter your password"
                    disabled={submitting}
                    aria-invalid={Boolean(error)}
                    className="input-field py-3 pl-10 pr-11 focus:ring-2 focus:ring-emerald-500 disabled:opacity-60 disabled:cursor-not-allowed"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                    tabIndex={-1}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer p-0.5 rounded"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {capsLock && (
                  <p className="mt-1.5 text-xs font-medium text-amber-600">Caps Lock is on</p>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={submitting || !email || !password}
                className="w-full py-3 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-sm shadow-emerald-600/20"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Signing in…</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    <span>Sign In</span>
                  </>
                )}
              </button>
            </form>

            {/* Security note */}
            <div className="text-center pt-4 border-t border-slate-100">
              <p className="text-xs text-slate-400">
                Forgot your password? Ask your admin to reset it.
              </p>
            </div>
          </div>
        </div>

        {/* Back to store link */}
        <p className="text-center mt-6 text-xs text-slate-500">
          <a href="/" className="hover:text-slate-300 transition-colors underline underline-offset-2">
            ← Back to Storefront
          </a>
        </p>
      </div>
    </div>
  )
}
