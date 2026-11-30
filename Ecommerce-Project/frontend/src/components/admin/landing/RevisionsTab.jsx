// src/components/admin/landing/RevisionsTab.jsx — undo history for the landing page
import { useEffect, useState } from 'react'
import { Eye, History, Loader2, RotateCcw } from 'lucide-react'
import { getLandingRevision, getLandingRevisions } from '../../../api/adminApi'
import { getErrorMessage } from '../../../utils/formatters'

const SOURCE_LABEL = { save: 'Before a save', restore: 'Before a restore' }

export default function RevisionsTab({ refreshKey, dirty, onPreview, onRestore, previewingId }) {
  const [items, setItems] = useState(null)
  const [error, setError] = useState(null)
  const [busyId, setBusyId] = useState(null)

  useEffect(() => {
    let cancelled = false
    setItems(null)
    getLandingRevisions()
      .then((res) => !cancelled && setItems(res.data?.data || []))
      .catch((err) => !cancelled && setError(getErrorMessage(err, 'Failed to load history')))
    return () => { cancelled = true }
  }, [refreshKey])

  async function handlePreview(id) {
    setBusyId(id)
    setError(null)
    try {
      const res = await getLandingRevision(id)
      onPreview(id, res.data?.data?.snapshot)
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load that version'))
    } finally {
      setBusyId(null)
    }
  }

  async function handleRestore(id) {
    const msg = dirty
      ? 'You have unsaved changes. Restoring will discard them and go back to this version. Continue?'
      : 'Go back to this version? The current version is kept in history, so you can undo this.'
    if (!window.confirm(msg)) return
    setBusyId(id)
    setError(null)
    try {
      await onRestore(id)
    } catch (err) {
      setError(getErrorMessage(err, 'Restore failed'))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
      <div>
        <h2 className="text-base font-bold text-slate-900 inline-flex items-center gap-2"><History className="h-4 w-4" /> History</h2>
        <p className="text-xs text-slate-500 mt-1">
          Every save keeps the version that was live <b>before</b> it (last 30). Preview an older version, or restore it.
          Product price/name changes are not part of the history.
        </p>
      </div>

      {error && <p className="text-sm text-rose-600">{error}</p>}
      {items === null && !error && <p className="text-sm text-slate-500 inline-flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Loading…</p>}
      {items && items.length === 0 && <p className="text-sm text-slate-500">No history yet. It appears after your next save.</p>}

      <div className="space-y-2">
        {(items || []).map((r) => (
          <div key={r.id} className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 ${previewingId === r.id ? 'border-amber-300 bg-amber-50' : 'border-slate-200 bg-slate-50'}`}>
            <div className="text-sm">
              <p className="font-semibold text-slate-900">
                Version before change on {new Date(r.createdAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}
              </p>
              <p className="text-xs text-slate-500">
                {SOURCE_LABEL[r.source] || r.source}{r.createdByName ? ` · by ${r.createdByName}` : ''}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" disabled={busyId === r.id} onClick={() => handlePreview(r.id)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer disabled:opacity-50">
                <Eye className="h-3.5 w-3.5" /> Preview
              </button>
              <button type="button" disabled={busyId === r.id} onClick={() => handleRestore(r.id)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-50">
                {busyId === r.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RotateCcw className="h-3.5 w-3.5" />} Restore
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
