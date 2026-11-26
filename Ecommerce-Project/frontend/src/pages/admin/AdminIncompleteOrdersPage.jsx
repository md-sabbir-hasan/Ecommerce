// src/pages/admin/AdminIncompleteOrdersPage.jsx — Abandoned Checkouts & Call Tracking
import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  PhoneCall,
  Search,
  RefreshCw,
  CheckCircle,
  Trash2,
  X,
  Loader2,
  Phone,
} from 'lucide-react'
import {
  convertIncompleteOrder,
  deleteIncompleteOrder,
  getIncompleteOrders,
  updateIncompleteOrder,
} from '../../api/adminApi'
import { useStore } from '../../context/StoreContext'
import PageMeta from '../../components/common/PageMeta'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import ErrorMessage from '../../components/common/ErrorMessage'
import AdminStatusBadge from '../../components/admin/AdminStatusBadge'
import { formatDate, formatPrice, getErrorMessage } from '../../utils/formatters'

const STATUS_TABS = ['', 'NEW', 'CONTACTED', 'CONFIRMED', 'CONVERTED', 'CANCELLED']

export default function AdminIncompleteOrdersPage() {
  const navigate = useNavigate()
  const { settings } = useStore()
  const currency = settings?.currency || 'BDT'

  const [status, setStatus] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const [records, setRecords] = useState([])
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [activeRecord, setActiveRecord] = useState(null)
  const [callForm, setCallForm] = useState({
    status: 'CONTACTED',
    callNotes: '',
    customerName: '',
    phone: '',
    address: '',
    district: '',
    deliveryArea: 'INSIDE_DHAKA',
    logCall: true,
  })
  const [saving, setSaving] = useState(false)
  const [modalError, setModalError] = useState(null)

  const abortControllerRef = useRef(null)

  // Debounce search input to avoid firing an API call on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmed = searchInput.trim()
      if (trimmed !== search) {
        setPage(1)
        setSearch(trimmed)
      }
    }, 350)
    return () => clearTimeout(timer)
  }, [searchInput, search])

  const fetchRecords = useCallback(() => {
    // Cancel any previous in-flight request (e.g. StrictMode double-mount or rapid filter change)
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    const controller = new AbortController()
    abortControllerRef.current = controller

    setLoading(true)
    setError(null)

    getIncompleteOrders(
      {
        page,
        limit: 15,
        ...(status && { status }),
        ...(search && { search }),
      },
      { signal: controller.signal }
    )
      .then((res) => {
        if (controller.signal.aborted) return
        const data = res.data?.data
        setRecords(data?.items || [])
        setPagination(data?.pagination || { page: 1, totalPages: 1, total: 0 })
      })
      .catch((err) => {
        if (
          controller.signal.aborted ||
          err?.code === 'ERR_CANCELED' ||
          err?.name === 'CanceledError' ||
          err?.name === 'AbortError'
        ) {
          return
        }
        setError(getErrorMessage(err, 'Failed to load incomplete orders'))
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      })
  }, [page, status, search])

  useEffect(() => {
    fetchRecords()
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [fetchRecords])

  function openCallModal(rec) {
    setActiveRecord(rec)
    setModalError(null)
    setCallForm({
      status: rec.status === 'NEW' ? 'CONTACTED' : rec.status,
      callNotes: rec.callNotes || '',
      customerName: rec.customerName || '',
      phone: rec.phone || '',
      address: rec.address || '',
      district: rec.district || 'Dhaka',
      deliveryArea: rec.deliveryArea || 'INSIDE_DHAKA',
      logCall: true,
    })
  }

  async function handleSaveCall(e) {
    e.preventDefault()
    if (!activeRecord) return
    setSaving(true)
    setModalError(null)
    try {
      await updateIncompleteOrder(activeRecord.id, callForm)
      setActiveRecord(null)
      fetchRecords()
    } catch (err) {
      setModalError(getErrorMessage(err, 'Failed to update call tracking'))
    } finally {
      setSaving(false)
    }
  }

  async function handleConvert(rec) {
    if (!window.confirm('Convert this incomplete checkout into a confirmed live order?')) return
    setSaving(true)
    setModalError(null)
    try {
      if (activeRecord?.id === rec.id) {
        await updateIncompleteOrder(rec.id, {
          customerName: callForm.customerName,
          phone: callForm.phone,
          address: callForm.address,
          district: callForm.district,
          deliveryArea: callForm.deliveryArea,
          callNotes: callForm.callNotes,
        })
      }
      const res = await convertIncompleteOrder(rec.id)
      const createdOrder = res.data?.data
      setActiveRecord(null)
      if (createdOrder?.id) {
        navigate(`/admin/orders/${createdOrder.id}`)
      } else {
        fetchRecords()
      }
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to convert incomplete order')
      if (activeRecord) setModalError(msg)
      else setError(msg)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this incomplete order record?')) return
    try {
      await deleteIncompleteOrder(id)
      fetchRecords()
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete record'))
    }
  }

  return (
    <div className="space-y-6">
      <PageMeta title="Incomplete Orders" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Incomplete Orders &amp; Call Tracking</h1>
          <p className="text-sm text-slate-500">
            Recover abandoned checkouts by calling customers and converting them into live orders.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchRecords}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-sm font-medium text-slate-700 cursor-pointer self-start"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab || 'ALL'}
              type="button"
              onClick={() => {
                setStatus(tab)
                setPage(1)
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                status === tab
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab || 'All'}
            </button>
          ))}
        </div>

        <div className="relative max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by customer name, phone, or district..."
            className="input-field pl-9"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-10">
            <LoadingSpinner label="Loading incomplete orders..." />
          </div>
        ) : error ? (
          <div className="p-6">
            <ErrorMessage message={error} onRetry={fetchRecords} />
          </div>
        ) : records.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No incomplete orders captured yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Address &amp; Items</th>
                  <th className="px-4 py-3">Est. Total</th>
                  <th className="px-4 py-3">Calls</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">
                        {rec.customerName || 'Unnamed Visitor'}
                      </div>
                      {rec.phone ? (
                        <a
                          href={`tel:${rec.phone}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:underline"
                        >
                          <Phone className="h-3 w-3" />
                          {rec.phone}
                        </a>
                      ) : (
                        <span className="text-xs text-slate-400">No phone yet</span>
                      )}
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Updated {formatDate(rec.updatedAt)}
                      </div>
                    </td>
                    <td className="px-4 py-3 max-w-xs">
                      <div className="text-xs text-slate-700 truncate">
                        {rec.address || 'Address not entered'}
                        {rec.district ? `, ${rec.district}` : ''}
                      </div>
                      {Array.isArray(rec.items) && rec.items.length > 0 && (
                        <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                          {rec.items
                            .map((i) => `${i.productName || 'Product'} ×${i.quantity}`)
                            .join(', ')}
                        </div>
                      )}
                      {rec.callNotes && (
                        <div className="text-[11px] text-sky-700 bg-sky-50 px-2 py-0.5 rounded mt-1 truncate">
                          Note: {rec.callNotes}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {rec.total ? formatPrice(rec.total, currency) : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-xs font-bold text-slate-800">{rec.callAttempts} call(s)</div>
                      {rec.lastCalledAt && (
                        <div className="text-[11px] text-slate-400">
                          Last: {formatDate(rec.lastCalledAt)}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <AdminStatusBadge status={rec.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openCallModal(rec)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-semibold cursor-pointer"
                        >
                          <PhoneCall className="h-3.5 w-3.5" />
                          Call Log
                        </button>
                        {rec.status !== 'CONVERTED' && (
                          <button
                            type="button"
                            onClick={() => handleDelete(rec.id)}
                            aria-label="Delete incomplete order"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
            <span>
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="btn-secondary text-xs py-1.5 px-3 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="btn-secondary text-xs py-1.5 px-3 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Call Tracking & Conversion Modal */}
      {activeRecord && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Call Follow-up &amp; Conversion</h2>
              <button
                type="button"
                onClick={() => setActiveRecord(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {modalError && <ErrorMessage message={modalError} />}

            <form onSubmit={handleSaveCall} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Customer Name
                  </label>
                  <input
                    type="text"
                    value={callForm.customerName}
                    onChange={(e) => setCallForm((p) => ({ ...p, customerName: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    value={callForm.phone}
                    onChange={(e) => setCallForm((p) => ({ ...p, phone: e.target.value }))}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    District
                  </label>
                  <input
                    type="text"
                    value={callForm.district}
                    onChange={(e) => setCallForm((p) => ({ ...p, district: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Delivery Area
                  </label>
                  <select
                    value={callForm.deliveryArea}
                    onChange={(e) => setCallForm((p) => ({ ...p, deliveryArea: e.target.value }))}
                    className="input-field bg-white"
                  >
                    <option value="INSIDE_DHAKA">Inside Dhaka</option>
                    <option value="OUTSIDE_DHAKA">Outside Dhaka</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Delivery Address
                </label>
                <textarea
                  rows={2}
                  value={callForm.address}
                  onChange={(e) => setCallForm((p) => ({ ...p, address: e.target.value }))}
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Follow-up Status
                  </label>
                  <select
                    value={callForm.status}
                    onChange={(e) => setCallForm((p) => ({ ...p, status: e.target.value }))}
                    className="input-field bg-white"
                  >
                    <option value="NEW">NEW</option>
                    <option value="CONTACTED">CONTACTED</option>
                    <option value="CONFIRMED">CONFIRMED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={callForm.logCall}
                      onChange={(e) => setCallForm((p) => ({ ...p, logCall: e.target.checked }))}
                      className="rounded border-slate-300"
                    />
                    Increment call attempt counter
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Call Notes
                </label>
                <textarea
                  rows={3}
                  value={callForm.callNotes}
                  onChange={(e) => setCallForm((p) => ({ ...p, callNotes: e.target.value }))}
                  placeholder="Customer asked to deliver tomorrow afternoon..."
                  className="input-field"
                />
              </div>

              <div className="flex flex-wrap justify-between gap-2 pt-2 border-t border-slate-100">
                {activeRecord.status !== 'CONVERTED' && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleConvert(activeRecord)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs cursor-pointer disabled:opacity-50"
                  >
                    <CheckCircle className="h-4 w-4" />
                    Convert to Live Order
                  </button>
                )}

                <div className="flex gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={() => setActiveRecord(null)}
                    className="btn-secondary text-xs"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="btn-primary text-xs inline-flex items-center gap-1.5"
                  >
                    {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    Save Call Log
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
