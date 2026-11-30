// src/pages/admin/AdminStaffPage.jsx — Create & manage staff accounts (ADMIN only)
import { useCallback, useEffect, useState } from 'react'
import { UserPlus, Loader2, KeyRound, Power, Eye, EyeOff, RefreshCw } from 'lucide-react'
import { createStaffMember, getStaffList, updateStaffMember } from '../../api/adminApi'
import PageMeta from '../../components/common/PageMeta'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import ErrorMessage from '../../components/common/ErrorMessage'
import { getErrorMessage } from '../../utils/formatters'

const EMPTY_FORM = { name: '', email: '', password: '' }

export default function AdminStaffPage() {
  const [staff, setStaff] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [message, setMessage] = useState(null)

  const [form, setForm] = useState(EMPTY_FORM)
  const [showPass, setShowPass] = useState(false)
  const [creating, setCreating] = useState(false)
  const [busyId, setBusyId] = useState(null)

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    getStaffList()
      .then((res) => setStaff(res.data?.data || []))
      .catch((err) => setError(getErrorMessage(err, 'Failed to load staff')))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function handleCreate(e) {
    e.preventDefault()
    setCreating(true)
    setError(null)
    setMessage(null)
    try {
      await createStaffMember({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
      })
      setForm(EMPTY_FORM)
      setShowPass(false)
      setMessage('Staff account created. Share the email and password with them securely.')
      load()
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to create staff account'))
    } finally {
      setCreating(false)
    }
  }

  async function handleToggleActive(member) {
    const next = !member.isActive
    const ok = window.confirm(
      next
        ? `Re-activate ${member.name}?`
        : `Deactivate ${member.name}? They will be signed out and can no longer log in. Their assigned orders stay assigned until you reassign them.`
    )
    if (!ok) return
    setBusyId(member.id)
    setError(null)
    setMessage(null)
    try {
      await updateStaffMember(member.id, { isActive: next })
      setMessage(`${member.name} ${next ? 'activated' : 'deactivated'}.`)
      load()
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update staff'))
    } finally {
      setBusyId(null)
    }
  }

  async function handleResetPassword(member) {
    const pw = window.prompt(`New password for ${member.name} (min 8 characters):`)
    if (pw === null) return
    if (pw.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    setBusyId(member.id)
    setError(null)
    setMessage(null)
    try {
      await updateStaffMember(member.id, { password: pw })
      setMessage(`Password updated for ${member.name}. They were signed out everywhere.`)
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to reset password'))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageMeta title="Staff" />

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Staff</h1>
          <p className="text-sm text-slate-500">
            Create staff accounts and assign orders to them from the Orders page. Staff can only see
            orders assigned to them.
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-sm font-medium text-slate-700 cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {message && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800 font-medium">
          {message}
        </div>
      )}
      {error && <ErrorMessage message={error} />}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Create form */}
        <form
          onSubmit={handleCreate}
          className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 self-start"
        >
          <h2 className="text-base font-bold text-slate-900">Add Staff Member</h2>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Name</label>
            <input
              type="text"
              required
              minLength={2}
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Email (login)</label>
            <input
              type="email"
              required
              autoComplete="off"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Password (min 8 characters)
            </label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                required
                minLength={8}
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                className="input-field pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label={showPass ? 'Hide password' : 'Show password'}
              >
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={creating}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm cursor-pointer disabled:opacity-50"
          >
            {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
            Create Staff Account
          </button>
        </form>

        {/* Staff list */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 overflow-hidden">
          {loading ? (
            <div className="p-10">
              <LoadingSpinner label="Loading staff..." />
            </div>
          ) : staff.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No staff yet. Add your first staff member on the left.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">Staff</th>
                    <th className="px-4 py-3">Open orders</th>
                    <th className="px-4 py-3">Total assigned</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {staff.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{m.name}</div>
                        <div className="text-xs text-slate-500">{m.email}</div>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-800">{m.assignedOpen}</td>
                      <td className="px-4 py-3 text-slate-600">{m.assignedTotal}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-md text-xs font-semibold ${
                            m.isActive
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {m.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            disabled={busyId === m.id}
                            onClick={() => handleResetPassword(m)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer disabled:opacity-50"
                          >
                            <KeyRound className="h-3.5 w-3.5" />
                            Password
                          </button>
                          <button
                            type="button"
                            disabled={busyId === m.id}
                            onClick={() => handleToggleActive(m)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-50 ${
                              m.isActive
                                ? 'bg-rose-50 hover:bg-rose-100 text-rose-700'
                                : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                            }`}
                          >
                            <Power className="h-3.5 w-3.5" />
                            {m.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
