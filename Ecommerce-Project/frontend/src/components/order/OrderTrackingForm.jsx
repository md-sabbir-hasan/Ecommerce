// src/components/order/OrderTrackingForm.jsx
import { Search, Loader2, CheckCircle2, Clock, Truck, XCircle, Package } from 'lucide-react'
import { formatDate, formatPrice } from '../../utils/formatters'
import { useStore } from '../../context/StoreContext'

const STATUS_BADGES = {
  PENDING: { label: 'Pending', cls: 'bg-amber-100 text-amber-800', icon: Clock },
  CONFIRMED: { label: 'Confirmed', cls: 'bg-blue-100 text-blue-800', icon: CheckCircle2 },
  SHIPPED: { label: 'Shipped', cls: 'bg-indigo-100 text-indigo-800', icon: Truck },
  DELIVERED: { label: 'Delivered', cls: 'bg-emerald-100 text-emerald-800', icon: CheckCircle2 },
  CANCELLED: { label: 'Cancelled', cls: 'bg-red-100 text-red-800', icon: XCircle },
}

export default function OrderTrackingForm({
  orderNumber,
  phone,
  onOrderNumberChange,
  onPhoneChange,
  onSubmit,
  loading,
  error,
  order,
}) {
  const { settings } = useStore()
  const currency = settings?.currency || 'BDT'
  const statusMeta = order ? STATUS_BADGES[order.status] || STATUS_BADGES.PENDING : null
  const StatusIcon = statusMeta?.icon || Package

  return (
    <div className="space-y-6">
      <form onSubmit={onSubmit} className="card space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="track-order-number" className="block text-sm font-medium text-gray-700 mb-1">
              Order Number <span className="text-red-500">*</span>
            </label>
            <input
              id="track-order-number"
              type="text"
              required
              value={orderNumber}
              onChange={(e) => onOrderNumberChange(e.target.value)}
              placeholder="e.g. ORD-20261126-A1B2C3"
              className="input-field"
            />
          </div>

          <div>
            <label htmlFor="track-phone" className="block text-sm font-medium text-gray-700 mb-1">
              Mobile Number <span className="text-red-500">*</span>
            </label>
            <input
              id="track-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => onPhoneChange(e.target.value)}
              placeholder="01XXXXXXXXX"
              className="input-field"
            />
          </div>
        </div>

        {error && (
          <p className="text-sm text-red-600 font-medium" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full sm:w-auto px-6 py-2.5 inline-flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          <span>{loading ? 'Tracking...' : 'Track Order'}</span>
        </button>
      </form>

      {order && (
        <div className="card space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-4">
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider">Order Number</p>
              <p className="text-lg font-bold text-gray-900">{order.orderNumber}</p>
              <p className="text-xs text-gray-500 mt-0.5">Placed on {formatDate(order.createdAt)}</p>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold ${statusMeta.cls}`}
            >
              <StatusIcon className="h-4 w-4" />
              {statusMeta.label}
            </span>
          </div>

          {/* Items */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Items</h3>
            <div className="divide-y divide-gray-100">
              {order.items?.map((item, idx) => (
                <div key={idx} className="py-2.5 flex justify-between gap-4 text-sm">
                  <div>
                    <p className="font-medium text-gray-900">{item.productName}</p>
                    {item.variantInfo && (
                      <p className="text-xs text-gray-500">{item.variantInfo}</p>
                    )}
                    <p className="text-xs text-gray-500">
                      {item.quantity} × {formatPrice(item.unitPrice, currency)}
                    </p>
                  </div>
                  <p className="font-semibold text-gray-900">{formatPrice(item.total, currency)}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Totals */}
          <div className="border-t border-gray-100 pt-4 space-y-1.5 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>{formatPrice(order.subtotal, currency)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Delivery Charge</span>
              <span>{formatPrice(order.deliveryCharge, currency)}</span>
            </div>
            <div className="flex justify-between font-bold text-base text-gray-900 pt-1">
              <span>Total</span>
              <span>{formatPrice(order.total, currency)}</span>
            </div>
          </div>

          {/* Status History */}
          {order.statusHistory?.length > 0 && (
            <div className="border-t border-gray-100 pt-4">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Status Timeline</h3>
              <ol className="space-y-3">
                {order.statusHistory.map((h, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm">
                    <span className="w-2 h-2 rounded-full bg-primary-600 mt-1.5 shrink-0" />
                    <div>
                      <p className="font-medium text-gray-900">
                        {h.toStatus}
                        <span className="text-xs font-normal text-gray-500 ml-2">
                          {formatDate(h.createdAt)}
                        </span>
                      </p>
                      {h.note && <p className="text-xs text-gray-500">{h.note}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
