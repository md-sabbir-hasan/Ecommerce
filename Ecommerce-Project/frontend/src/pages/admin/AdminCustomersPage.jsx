// src/pages/admin/AdminCustomersPage.jsx — Customer Management & Order History
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Eye, X, Loader2, Phone, MapPin } from 'lucide-react'
import { getAdminCustomerById, getAdminCustomers, updateCustomer } from '../../api/adminApi'
import { useStore } from '../../context/StoreContext'
import PageMeta from '../../components/common/PageMeta'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import ErrorMessage from '../../components/common/ErrorMessage'
import AdminStatusBadge from '../../components/admin/AdminStatusBadge'
import { formatDate, formatPrice, getErrorMessage } from '../../utils/formatters'

export default function AdminCustomersPage() {
  const { settings } = useStore()
  const currency = settings?.currency || 'BDT'

  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [customers, setCustomers] = useState([])
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [editForm, setEditForm] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState(null)

  const fetchCustomers = useCallback(() => {
    setLoading(true)
    setError(null)
    getAdminCustomers({
      page,
      limit: 20,
      ...(search.trim() && { search: search.trim() }),
    })
      .then((res) => {
        const data = res.data?.data
        setCustomers(data?.items || [])
        setPagination(data?.pagination || { page: 1, totalPages: 1, total: 0 })
      })
      .catch((err) => setError(getErrorMessage(err, 'Failed to load customers')))
      .finally(() => setLoading(false))
  }, [page, search])

  useEffect(() => {
    fetchCustomers()
  }, [fetchCustomers])

  async function openCustomer(id) {
    setDetailLoading(true)
    setSaveError(null)
    try {
      const res = await getAdminCustomerById(id)
      const c = res.data?.data
      setSelectedCustomer(c)
      setEditForm({
        name: c.name || '',
        phone: c.phone || '',
        email: c.email || '',
        district: c.district || '',
        area: c.area || 'INSIDE_DHAKA',
        address: c.address || '',
        isActive: Boolean(c.isActive),
      })
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load customer details'))
    } finally {
      setDetailLoading(false)
    }
  }

  async function handleSaveCustomer(e) {
    e.preventDefault()
    if (!selectedCustomer) return
    setSaving(true)
    setSaveError(null)
    try {
      await updateCustomer(selectedCustomer.id, editForm)
      setSelectedCustomer(null)
      fetchCustomers()
    } catch (err) {
      setSaveError(getErrorMessage(err, 'Failed to update customer'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageMeta title="Customers Management" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Customers</h1>
          <p className="text-sm text-slate-500">
            {pagination.total} registered {pagination.total === 1 ? 'customer' : 'customers'}
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder="Search name, phone, email..."
            className="input-field pl-9 bg-white"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-10">
            <LoadingSpinner label="Loading customers..." />
          </div>
        ) : error ? (
          <div className="p-6">
            <ErrorMessage message={error} onRetry={fetchCustomers} />
          </div>
        ) : customers.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">No customers found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Orders</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{c.name}</div>
                      {c.email && <div className="text-xs text-slate-400">{c.email}</div>}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-700">{c.phone}</td>
                    <td className="px-4 py-3">
                      <div className="text-xs font-medium text-slate-700">{c.district}</div>
                      <div className="text-xs text-slate-400">
                        {c.area === 'INSIDE_DHAKA' ? 'Inside Dhaka' : 'Outside Dhaka'}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {c._count?.orders ?? 0}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          c.isActive
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {c.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => openCustomer(c.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View &amp; Edit
                      </button>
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

      {/* Customer Detail Modal */}
      {(detailLoading || selectedCustomer) && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto space-y-5">
            {detailLoading ? (
              <LoadingSpinner label="Loading customer profile..." />
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">{selectedCustomer.name}</h2>
                    <p className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                      <Phone className="h-3.5 w-3.5" /> {selectedCustomer.phone}
                      <span>•</span>
                      <MapPin className="h-3.5 w-3.5" /> {selectedCustomer.district}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedCustomer(null)}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {saveError && <ErrorMessage message={saveError} />}

                <form onSubmit={handleSaveCustomer} className="space-y-3 text-sm border-b border-slate-100 pb-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Name</label>
                      <input
                        type="text"
                        required
                        value={editForm.name}
                        onChange={(e) => setEditForm((p) => ({ ...p, name: e.target.value }))}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Phone</label>
                      <input
                        type="tel"
                        required
                        value={editForm.phone}
                        onChange={(e) => setEditForm((p) => ({ ...p, phone: e.target.value }))}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">District</label>
                      <input
                        type="text"
                        required
                        value={editForm.district}
                        onChange={(e) => setEditForm((p) => ({ ...p, district: e.target.value }))}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Delivery Area</label>
                      <select
                        value={editForm.area}
                        onChange={(e) => setEditForm((p) => ({ ...p, area: e.target.value }))}
                        className="input-field bg-white"
                      >
                        <option value="INSIDE_DHAKA">Inside Dhaka</option>
                        <option value="OUTSIDE_DHAKA">Outside Dhaka</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Address</label>
                    <textarea
                      rows={2}
                      required
                      value={editForm.address}
                      onChange={(e) => setEditForm((p) => ({ ...p, address: e.target.value }))}
                      className="input-field"
                    />
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={editForm.isActive}
                        onChange={(e) => setEditForm((p) => ({ ...p, isActive: e.target.checked }))}
                      />
                      Active Customer
                    </label>
                    <button
                      type="submit"
                      disabled={saving}
                      className="btn-primary text-xs inline-flex items-center gap-1.5"
                    >
                      {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      Save Customer
                    </button>
                  </div>
                </form>

                <div>
                  <h3 className="text-sm font-bold text-slate-900 mb-2">
                    Recent Orders ({selectedCustomer.orders?.length || 0})
                  </h3>
                  {!selectedCustomer.orders?.length ? (
                    <p className="text-xs text-slate-500">No orders yet.</p>
                  ) : (
                    <div className="divide-y divide-slate-100 border border-slate-100 rounded-lg">
                      {selectedCustomer.orders.map((ord) => (
                        <div
                          key={ord.id}
                          className="px-3 py-2.5 flex items-center justify-between text-xs"
                        >
                          <div>
                            <Link
                              to={`/admin/orders/${ord.id}`}
                              className="font-bold text-emerald-600 hover:underline"
                            >
                              {ord.orderNumber}
                            </Link>
                            <span className="text-slate-400 ml-2">{formatDate(ord.createdAt)}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-slate-900">
                              {formatPrice(ord.total, currency)}
                            </span>
                            <AdminStatusBadge status={ord.status} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
