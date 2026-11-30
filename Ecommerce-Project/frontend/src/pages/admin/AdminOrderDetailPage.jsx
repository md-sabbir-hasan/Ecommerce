// src/pages/admin/AdminOrderDetailPage.jsx — Full Order Details, Courier Dispatch & Printable Invoice
import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Printer,
  Truck,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Phone,
  MapPin,
  Clock,
  Loader2,
  UserCheck,
} from 'lucide-react'
import {
  assignOrders,
  cancelOrder,
  dispatchOrderCourier,
  getAdminOrderById,
  getStaffList,
  syncOrderCourierStatus,
  updateOrderPaymentStatus,
  updateOrderStatus,
} from '../../api/adminApi'
import { useAuth } from '../../context/AuthContext'
import { useStore } from '../../context/StoreContext'
import PageMeta from '../../components/common/PageMeta'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import ErrorMessage from '../../components/common/ErrorMessage'
import AdminStatusBadge from '../../components/admin/AdminStatusBadge'
import { formatDate, formatPrice, getErrorMessage } from '../../utils/formatters'

const NEXT_STATUS_OPTIONS = {
  PENDING: ['CONFIRMED'],
  CONFIRMED: ['SHIPPED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
}

export default function AdminOrderDetailPage() {
  const { id } = useParams()
  const { settings } = useStore()
  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMIN'
  const currency = settings?.currency || 'BDT'

  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [actionLoading, setActionLoading] = useState(false)
  const [actionMessage, setActionMessage] = useState(null)
  const [actionError, setActionError] = useState(null)
  const [statusNote, setStatusNote] = useState('')
  const [staff, setStaff] = useState([])
  const [assignTo, setAssignTo] = useState('')

  const fetchOrder = useCallback(() => {
    setLoading(true)
    setError(null)
    getAdminOrderById(id)
      .then((res) => setOrder(res.data?.data || null))
      .catch((err) => setError(getErrorMessage(err, 'Failed to load order details')))
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => {
    fetchOrder()
  }, [fetchOrder])

  useEffect(() => {
    if (!isAdmin) return
    getStaffList()
      .then((res) => setStaff((res.data?.data || []).filter((m) => m.isActive)))
      .catch(() => setStaff([]))
  }, [isAdmin])

  async function handleAssign() {
    if (!assignTo) return
    const unassign = assignTo === '__none__'
    setActionLoading(true)
    setActionError(null)
    setActionMessage(null)
    try {
      await assignOrders({ orderIds: [id], assigneeId: unassign ? null : assignTo })
      const picked = staff.find((m) => m.id === assignTo)
      setOrder((prev) => ({
        ...prev,
        assignedTo: unassign ? null : { id: picked.id, name: picked.name },
      }))
      setAssignTo('')
      setActionMessage(unassign ? 'Assignment removed.' : `Order assigned to ${picked?.name}.`)
    } catch (err) {
      setActionError(getErrorMessage(err, 'Failed to assign order'))
    } finally {
      setActionLoading(false)
    }
  }

  async function handleStatusTransition(nextStatus) {
    setActionLoading(true)
    setActionError(null)
    setActionMessage(null)
    try {
      const res = await updateOrderStatus(id, {
        status: nextStatus,
        ...(statusNote.trim() && { note: statusNote.trim() }),
      })
      setOrder((prev) => ({ ...prev, ...res.data?.data }))
      setStatusNote('')
      setActionMessage(`Order status updated to ${nextStatus}`)
    } catch (err) {
      setActionError(getErrorMessage(err, 'Failed to update order status'))
    } finally {
      setActionLoading(false)
    }
  }

  async function handleCancelOrder() {
    if (!window.confirm('Cancel this order and restore product stock?')) return
    setActionLoading(true)
    setActionError(null)
    setActionMessage(null)
    try {
      const res = await cancelOrder(id, statusNote.trim() || 'Cancelled by admin')
      setOrder((prev) => ({ ...prev, ...res.data?.data }))
      setStatusNote('')
      setActionMessage('Order cancelled and stock restored.')
    } catch (err) {
      setActionError(getErrorMessage(err, 'Failed to cancel order'))
    } finally {
      setActionLoading(false)
    }
  }

  async function handlePaymentChange(paymentStatus) {
    setActionLoading(true)
    setActionError(null)
    try {
      const res = await updateOrderPaymentStatus(id, paymentStatus)
      setOrder((prev) => ({ ...prev, paymentStatus: res.data?.data?.paymentStatus || paymentStatus }))
      setActionMessage(`Payment status updated to ${paymentStatus}`)
    } catch (err) {
      setActionError(getErrorMessage(err, 'Failed to update payment status'))
    } finally {
      setActionLoading(false)
    }
  }

  async function handleDispatchCourier() {
    setActionLoading(true)
    setActionError(null)
    setActionMessage(null)
    try {
      const res = await dispatchOrderCourier(id, { provider: 'STEADFAST', markShipped: true })
      setOrder((prev) => ({ ...prev, ...res.data?.data }))
      setActionMessage('Parcel dispatched to Steadfast Courier!')
    } catch (err) {
      setActionError(getErrorMessage(err, 'Courier dispatch failed'))
    } finally {
      setActionLoading(false)
    }
  }

  async function handleSyncCourier() {
    setActionLoading(true)
    setActionError(null)
    try {
      const res = await syncOrderCourierStatus(id)
      setOrder((prev) => ({ ...prev, ...res.data?.data }))
      setActionMessage('Courier status synced.')
    } catch (err) {
      setActionError(getErrorMessage(err, 'Failed to sync courier status'))
    } finally {
      setActionLoading(false)
    }
  }

  if (loading) return <LoadingSpinner label="Loading order details..." fullHeight />
  if (error) return <ErrorMessage message={error} onRetry={fetchOrder} />
  if (!order) return null

  const nextStatuses = NEXT_STATUS_OPTIONS[order.status] || []
  const canCancel = isAdmin && !['DELIVERED', 'CANCELLED'].includes(order.status)

  return (
    <div className="space-y-6">
      <PageMeta title={`Order ${order.orderNumber}`} />

      {/* Top Action Bar (hidden when printing) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/orders"
            className="p-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">{order.orderNumber}</h1>
              <AdminStatusBadge status={order.status} />
              <AdminStatusBadge status={order.paymentStatus} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Placed {formatDate(order.createdAt)}
              {order.assignedTo ? ` • Assigned to ${order.assignedTo.name}` : isAdmin ? ' • Unassigned' : ''}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer self-start"
        >
          <Printer className="h-4 w-4" />
          Print Invoice
        </button>
      </div>

      {actionMessage && (
        <div className="no-print rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800 font-medium">
          {actionMessage}
        </div>
      )}
      {actionError && <div className="no-print"><ErrorMessage message={actionError} /></div>}

      {/* Main Operations Grid (hidden when printing — invoice block below prints cleanly) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 no-print">
        {/* Left 2 cols: Customer + Items + History */}
        <div className="lg:col-span-2 space-y-6">
          {/* Customer Info */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
            <h2 className="text-base font-bold text-slate-900">Customer &amp; Delivery Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="space-y-1">
                <p className="text-xs uppercase font-semibold text-slate-400">Recipient</p>
                <p className="font-semibold text-slate-900">
                  {order.shippingName || order.customer?.name}
                </p>
                <a
                  href={`tel:${order.shippingPhone || order.customer?.phone}`}
                  className="inline-flex items-center gap-1.5 text-emerald-600 font-medium hover:underline"
                >
                  <Phone className="h-3.5 w-3.5" />
                  {order.shippingPhone || order.customer?.phone}
                </a>
                {order.customer?.email && (
                  <p className="text-xs text-slate-500">{order.customer.email}</p>
                )}
              </div>

              <div className="space-y-1">
                <p className="text-xs uppercase font-semibold text-slate-400">Shipping Address</p>
                <p className="text-slate-700 flex items-start gap-1.5">
                  <MapPin className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                  <span>
                    {order.deliveryAddress}
                    {order.shippingDistrict ? `, ${order.shippingDistrict}` : ''}
                  </span>
                </p>
                <p className="text-xs font-medium text-slate-500">
                  Area: {order.deliveryArea === 'INSIDE_DHAKA' ? 'Inside Dhaka' : 'Outside Dhaka'}
                </p>
              </div>
            </div>

            {order.note && (
              <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
                <span className="font-semibold">Customer Note:</span> {order.note}
              </div>
            )}
          </div>

          {/* Order Items */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-900">Order Items</h2>
            </div>
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Qty</th>
                  <th className="px-4 py-3">Unit Price</th>
                  <th className="px-4 py-3 text-right">Line Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {order.items?.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{item.productName}</div>
                      {item.variantInfo && (
                        <div className="text-xs text-slate-500">{item.variantInfo}</div>
                      )}
                    </td>
                    <td className="px-4 py-3">{item.quantity}</td>
                    <td className="px-4 py-3">{formatPrice(item.unitPrice, currency)}</td>
                    <td className="px-4 py-3 text-right font-semibold">
                      {formatPrice(item.total, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="p-4 bg-slate-50 border-t border-slate-100 space-y-1.5 text-sm max-w-xs ml-auto">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal, currency)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery Charge</span>
                <span>{formatPrice(order.deliveryCharge, currency)}</span>
              </div>
              <div className="flex justify-between font-bold text-base text-slate-900 pt-1.5 border-t border-slate-200">
                <span>Total (COD)</span>
                <span>{formatPrice(order.total, currency)}</span>
              </div>
            </div>
          </div>

          {/* Status History */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Status Timeline</h2>
            <div className="space-y-3">
              {order.statusHistory?.map((h) => (
                <div key={h.id} className="flex items-start gap-3 text-sm">
                  <Clock className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <AdminStatusBadge status={h.toStatus} />
                      <span className="text-xs text-slate-400">{formatDate(h.createdAt)}</span>
                      {h.changedBy?.name && (
                        <span className="text-xs text-slate-500">by {h.changedBy.name}</span>
                      )}
                    </div>
                    {h.note && <p className="text-xs text-slate-600 mt-1">{h.note}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: Actions + Courier */}
        <div className="space-y-6">
          {/* Assignment (admin only) */}
          {isAdmin && (
            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
              <div className="flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-slate-500" />
                <h2 className="text-base font-bold text-slate-900">Assigned To</h2>
              </div>
              <p className="text-sm text-slate-700">
                {order.assignedTo ? (
                  <span className="font-semibold">{order.assignedTo.name}</span>
                ) : (
                  <span className="text-slate-400">Unassigned</span>
                )}
              </p>
              <div className="flex gap-2">
                <select
                  value={assignTo}
                  onChange={(e) => setAssignTo(e.target.value)}
                  className="input-field bg-white flex-1"
                >
                  <option value="">{order.assignedTo ? 'Reassign to…' : 'Assign to…'}</option>
                  {staff
                    .filter((m) => m.id !== order.assignedTo?.id)
                    .map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  {order.assignedTo && <option value="__none__">— Remove assignment —</option>}
                </select>
                <button
                  type="button"
                  disabled={actionLoading || !assignTo}
                  onClick={handleAssign}
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-40"
                >
                  Save
                </button>
              </div>
            </div>
          )}

          {/* Status Management */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Update Order Status</h2>

            <input
              type="text"
              value={statusNote}
              onChange={(e) => setStatusNote(e.target.value)}
              placeholder="Optional status note..."
              className="input-field"
            />

            <div className="flex flex-col gap-2">
              {nextStatuses.map((next) => (
                <button
                  key={next}
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleStatusTransition(next)}
                  className="w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {actionLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  Mark as {next}
                </button>
              ))}

              {canCancel && (
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={handleCancelOrder}
                  className="w-full py-2.5 px-4 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  <XCircle className="h-4 w-4" />
                  Cancel &amp; Restore Stock
                </button>
              )}

              {nextStatuses.length === 0 && !canCancel && (
                <p className="text-xs text-slate-500">
                  Order is in final status ({order.status}).
                </p>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-2">
              <label className="block text-xs font-semibold uppercase text-slate-500">
                Payment Status
              </label>
              {isAdmin ? (
                <select
                  value={order.paymentStatus}
                  disabled={actionLoading}
                  onChange={(e) => handlePaymentChange(e.target.value)}
                  className="input-field bg-white"
                >
                  <option value="UNPAID">UNPAID</option>
                  <option value="PAID">PAID</option>
                  <option value="REFUNDED">REFUNDED</option>
                </select>
              ) : (
                <p className="text-sm font-semibold text-slate-800">{order.paymentStatus}</p>
              )}
            </div>
          </div>

          {/* Steadfast Courier Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Truck className="h-5 w-5 text-indigo-600" />
              <h2 className="text-base font-bold text-slate-900">Steadfast Courier</h2>
            </div>

            {order.courierConsignmentId || order.courierTrackingCode ? (
              <div className="space-y-3 text-sm">
                <div className="rounded-lg bg-indigo-50 border border-indigo-200 p-3 space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-indigo-700">Consignment ID</span>
                    <span className="font-bold text-indigo-950">{order.courierConsignmentId}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-indigo-700">Tracking Code</span>
                    <span className="font-bold text-indigo-950">{order.courierTrackingCode || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-indigo-700">Courier Status</span>
                    <span className="font-bold text-indigo-950 uppercase">{order.courierStatus || 'in_review'}</span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={handleSyncCourier}
                  className="w-full py-2 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Sync Live Courier Status
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-slate-500">
                  Send this order directly to Steadfast Courier with automatic COD amount (
                  {formatPrice(order.total, currency)}).
                </p>
                <button
                  type="button"
                  disabled={actionLoading || order.status === 'CANCELLED'}
                  onClick={handleDispatchCourier}
                  className="w-full py-2.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  <Truck className="h-4 w-4" />
                  Dispatch via Steadfast
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Printable Invoice Block (Visible on print, also previewable cleanly below) */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 print-container">
        <div className="flex flex-col sm:flex-row justify-between gap-4 border-b border-slate-200 pb-6 mb-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {settings?.storeName || 'E-commerce Store'}
            </h2>
            {settings?.storeAddress && (
              <p className="text-xs text-slate-500 mt-1">{settings.storeAddress}</p>
            )}
            {settings?.storePhone && (
              <p className="text-xs text-slate-500">Phone: {settings.storePhone}</p>
            )}
          </div>
          <div className="sm:text-right">
            <p className="text-xs uppercase font-bold tracking-wider text-slate-400">INVOICE</p>
            <p className="text-lg font-bold text-slate-900">{order.orderNumber}</p>
            <p className="text-xs text-slate-500">Date: {formatDate(order.createdAt)}</p>
            {order.courierTrackingCode && (
              <p className="text-xs text-slate-600 mt-1">
                Courier Tracking: <span className="font-semibold">{order.courierTrackingCode}</span>
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 text-sm">
          <div>
            <p className="text-xs font-bold uppercase text-slate-400 mb-1">Bill / Ship To</p>
            <p className="font-semibold text-slate-900">
              {order.shippingName || order.customer?.name}
            </p>
            <p className="text-slate-600">{order.shippingPhone || order.customer?.phone}</p>
            <p className="text-slate-600">
              {order.deliveryAddress}
              {order.shippingDistrict ? `, ${order.shippingDistrict}` : ''}
            </p>
          </div>
          <div className="sm:text-right">
            <p className="text-xs font-bold uppercase text-slate-400 mb-1">Payment Details</p>
            <p className="text-slate-700">Method: Cash on Delivery</p>
            <p className="text-slate-700">Payment Status: {order.paymentStatus}</p>
            <p className="text-slate-700">
              Delivery: {order.deliveryArea === 'INSIDE_DHAKA' ? 'Inside Dhaka' : 'Outside Dhaka'}
            </p>
          </div>
        </div>

        <table className="w-full text-sm text-left border-t border-b border-slate-200 mb-6">
          <thead>
            <tr className="text-xs uppercase text-slate-500 border-b border-slate-200">
              <th className="py-2.5">Item</th>
              <th className="py-2.5 text-center">Qty</th>
              <th className="py-2.5 text-right">Unit Price</th>
              <th className="py-2.5 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {order.items?.map((item) => (
              <tr key={item.id}>
                <td className="py-2.5">
                  <span className="font-medium text-slate-900">{item.productName}</span>
                  {item.variantInfo && (
                    <span className="text-xs text-slate-500 ml-1">({item.variantInfo})</span>
                  )}
                </td>
                <td className="py-2.5 text-center">{item.quantity}</td>
                <td className="py-2.5 text-right">{formatPrice(item.unitPrice, currency)}</td>
                <td className="py-2.5 text-right font-semibold">
                  {formatPrice(item.total, currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end">
          <div className="w-full max-w-xs space-y-1.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{formatPrice(order.subtotal, currency)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Delivery Charge</span>
              <span>{formatPrice(order.deliveryCharge, currency)}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-slate-900 border-t border-slate-200 pt-2">
              <span>Total Payable (COD)</span>
              <span>{formatPrice(order.total, currency)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
