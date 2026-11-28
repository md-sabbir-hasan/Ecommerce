// src/pages/admin/AdminOrdersPage.jsx — Order management with search, filters, pagination & status updates
import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search, Truck, Eye, RefreshCw, Calendar } from 'lucide-react'
import { getAdminOrders } from '../../api/adminApi'
import { useStore } from '../../context/StoreContext'
import PageMeta from '../../components/common/PageMeta'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import ErrorMessage from '../../components/common/ErrorMessage'
import AdminStatusBadge from '../../components/admin/AdminStatusBadge'
import { formatDate, formatPrice, getErrorMessage } from '../../utils/formatters'

const STATUS_TABS = ['', 'PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED']

export default function AdminOrdersPage() {
  const { settings } = useStore()
  const currency = settings?.currency || 'BDT'
  const [searchParams, setSearchParams] = useSearchParams()

  const status = searchParams.get('status') || ''
  const deliveryArea = searchParams.get('deliveryArea') || ''
  const today = searchParams.get('today') || ''
  const search = searchParams.get('search') || ''
  const page = Math.max(1, Number(searchParams.get('page')) || 1)

  const [localSearch, setLocalSearch] = useState(search)
  const [orders, setOrders] = useState([])
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchOrders = useCallback(() => {
    setLoading(true)
    setError(null)
    getAdminOrders({
      page,
      limit: 15,
      ...(status && { status }),
      ...(deliveryArea && { deliveryArea }),
      ...(today === 'true' && { today: 'true' }),
      ...(search && { search }),
    })
      .then((res) => {
        const data = res.data?.data
        setOrders(data?.items || [])
        setPagination(data?.pagination || { page: 1, totalPages: 1, total: 0 })
      })
      .catch((err) => setError(getErrorMessage(err, 'Failed to load orders')))
      .finally(() => setLoading(false))
  }, [page, status, deliveryArea, today, search])

  useEffect(() => {
    fetchOrders()
  }, [fetchOrders])

  function updateParams(updates) {
    const next = new URLSearchParams(searchParams)
    Object.entries(updates).forEach(([k, v]) => {
      if (!v) next.delete(k)
      else next.set(k, String(v))
    })
    setSearchParams(next)
  }

  function handleSearchSubmit(e) {
    e.preventDefault()
    updateParams({ search: localSearch.trim(), page: 1 })
  }

  return (
    <div className="space-y-6">
      <PageMeta title="Orders Management" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Orders Management</h1>
          <p className="text-sm text-slate-500">
            {pagination.total} total {pagination.total === 1 ? 'order' : 'orders'} found
          </p>
        </div>
        <button
          type="button"
          onClick={fetchOrders}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-sm font-medium text-slate-700 cursor-pointer self-start"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-4">
        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab || 'ALL'}
              type="button"
              onClick={() => updateParams({ status: tab, page: 1 })}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                status === tab
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab || 'All Orders'}
            </button>
          ))}
        </div>

        <div className="flex flex-col md:flex-row gap-3">
          <form onSubmit={handleSearchSubmit} className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search order #, customer name, phone, or tracking code..."
              className="input-field pl-9"
            />
          </form>

          <select
            value={deliveryArea}
            onChange={(e) => updateParams({ deliveryArea: e.target.value, page: 1 })}
            className="input-field md:w-48 bg-white"
          >
            <option value="">All Delivery Areas</option>
            <option value="INSIDE_DHAKA">Inside Dhaka</option>
            <option value="OUTSIDE_DHAKA">Outside Dhaka</option>
          </select>

          <button
            type="button"
            onClick={() => updateParams({ today: today === 'true' ? '' : 'true', page: 1 })}
            className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
              today === 'true'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Calendar className="h-4 w-4" />
            Today Only
          </button>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-10">
            <LoadingSpinner label="Loading orders..." />
          </div>
        ) : error ? (
          <div className="p-6">
            <ErrorMessage message={error} onRetry={fetchOrders} />
          </div>
        ) : orders.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No orders match the current filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Area</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Courier</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <Link
                        to={`/admin/orders/${ord.id}`}
                        className="font-bold text-slate-900 hover:text-emerald-600"
                      >
                        {ord.orderNumber}
                      </Link>
                      <div className="text-xs text-slate-400">{formatDate(ord.createdAt)}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-800">
                        {ord.shippingName || ord.customer?.name}
                      </div>
                      <div className="text-xs text-slate-500">
                        {ord.shippingPhone || ord.customer?.phone}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-xs font-medium text-slate-700">
                        {ord.deliveryArea === 'INSIDE_DHAKA' ? 'Inside Dhaka' : 'Outside Dhaka'}
                      </div>
                      <div className="text-xs text-slate-400">{ord.shippingDistrict}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">
                        {formatPrice(ord.total, currency)}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {ord._count?.items || 0} item(s) • {ord.paymentStatus}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <AdminStatusBadge status={ord.status} />
                    </td>
                    <td className="px-4 py-3">
                      {ord.courierTrackingCode || ord.courierConsignmentId ? (
                        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-md">
                          <Truck className="h-3.5 w-3.5" />
                          <span>{ord.courierTrackingCode || ord.courierConsignmentId}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">Not dispatched</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to={`/admin/orders/${ord.id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 transition-colors"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
            <span>
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} orders)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => updateParams({ page: page - 1 })}
                className="btn-secondary text-xs py-1.5 px-3 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => updateParams({ page: page + 1 })}
                className="btn-secondary text-xs py-1.5 px-3 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
