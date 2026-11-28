// src/components/checkout/OrderSummary.jsx
import { formatPrice } from '../../utils/formatters'
import { useStore } from '../../context/StoreContext'

export default function OrderSummary({ items = [], subtotal = 0, deliveryArea = 'INSIDE_DHAKA' }) {
  const { settings, settingsLoading } = useStore()
  const currency = settings?.currency || 'BDT'

  let deliveryCharge = null
  if (!settingsLoading && settings?.insideDhakaCharge !== null) {
    if (
      settings.freeDeliveryMinOrder !== null &&
      subtotal >= Number(settings.freeDeliveryMinOrder)
    ) {
      deliveryCharge = 0
    } else {
      deliveryCharge =
        deliveryArea === 'INSIDE_DHAKA'
          ? Number(settings.insideDhakaCharge)
          : Number(settings.outsideDhakaCharge)
    }
  }

  const estimatedTotal = deliveryCharge !== null ? subtotal + deliveryCharge : null

  return (
    <div className="card space-y-4">
      <h2 className="text-lg font-bold text-gray-900">Order Summary</h2>

      <div className="divide-y divide-gray-100 max-h-72 overflow-y-auto pr-1">
        {items.map((item) => (
          <div
            key={`${item.productId}-${item.variantId || 'base'}`}
            className="py-3 flex items-start justify-between gap-3 text-sm"
          >
            <div className="min-w-0">
              <p className="font-medium text-gray-900 truncate">{item.name}</p>
              {item.variantLabel && (
                <p className="text-xs text-gray-500">{item.variantLabel}</p>
              )}
              <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
            </div>
            <span className="font-semibold text-gray-900 shrink-0">
              {formatPrice(item.unitPrice * item.quantity, currency)}
            </span>
          </div>
        ))}
      </div>

      <div className="border-t border-gray-200 pt-4 space-y-2.5 text-sm">
        <div className="flex justify-between text-gray-600">
          <span>Subtotal</span>
          <span className="font-medium text-gray-900">{formatPrice(subtotal, currency)}</span>
        </div>

        <div className="flex justify-between text-gray-600">
          <span>
            Delivery ({deliveryArea === 'INSIDE_DHAKA' ? 'Inside Dhaka' : 'Outside Dhaka'})
          </span>
          <span className="font-medium text-gray-900">
            {deliveryCharge === null
              ? 'Calculating...'
              : deliveryCharge === 0
              ? 'Free'
              : formatPrice(deliveryCharge, currency)}
          </span>
        </div>

        <div className="border-t border-gray-200 pt-3 flex justify-between text-base font-bold text-gray-900">
          <span>Estimated Total</span>
          <span>
            {estimatedTotal !== null ? formatPrice(estimatedTotal, currency) : '—'}
          </span>
        </div>
      </div>

      <p className="text-xs text-gray-500 leading-relaxed">
        Payment Method: <strong className="text-gray-700">Cash on Delivery</strong>. Final totals
        are verified by the server upon order confirmation.
      </p>
    </div>
  )
}
