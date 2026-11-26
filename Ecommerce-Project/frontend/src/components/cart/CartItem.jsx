// src/components/cart/CartItem.jsx
import { Link } from 'react-router-dom'
import { Trash2, Package, AlertTriangle } from 'lucide-react'
import QuantitySelector from '../product/QuantitySelector'
import { formatPrice } from '../../utils/formatters'
import { useStore } from '../../context/StoreContext'

export default function CartItem({ item, onUpdateQuantity, onRemove }) {
  const { settings } = useStore()
  const currency = settings?.currency || 'BDT'
  const lineTotal = item.unitPrice * item.quantity

  return (
    <div
      className={`card p-4 sm:p-5 flex flex-col sm:flex-row gap-4 ${
        item.unavailable ? 'border-red-300 bg-red-50/40' : ''
      }`}
    >
      <Link
        to={`/product/${item.slug}`}
        className="w-24 h-24 rounded-lg bg-gray-100 border border-gray-200 overflow-hidden shrink-0 flex items-center justify-center"
      >
        {item.image ? (
          <img
            src={item.image}
            alt={item.name}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        ) : (
          <Package className="h-8 w-8 text-gray-400" />
        )}
      </Link>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Link
              to={`/product/${item.slug}`}
              className="font-semibold text-gray-900 hover:text-primary-600 transition-colors"
            >
              {item.name}
            </Link>
            {item.variantLabel && (
              <p className="text-xs text-gray-500 mt-0.5">{item.variantLabel}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onRemove(item.productId, item.variantId)}
            aria-label={`Remove ${item.name}`}
            className="text-gray-400 hover:text-red-600 p-1 cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        {item.unavailable ? (
          <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-red-700">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>Currently unavailable or out of stock. Remove to proceed.</span>
          </div>
        ) : (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <QuantitySelector
                quantity={item.quantity}
                maxStock={item.stock}
                onChange={(qty) => onUpdateQuantity(item.productId, item.variantId, qty)}
              />
              <span className="text-xs text-gray-500">
                {formatPrice(item.unitPrice, currency)} each ({item.stock} in stock)
              </span>
            </div>
            <p className="font-bold text-gray-900">{formatPrice(lineTotal, currency)}</p>
          </div>
        )}
      </div>
    </div>
  )
}
