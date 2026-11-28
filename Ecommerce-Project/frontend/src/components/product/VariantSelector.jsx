// src/components/product/VariantSelector.jsx
import { formatPrice } from '../../utils/formatters'
import { useStore } from '../../context/StoreContext'

export default function VariantSelector({
  variants = [],
  selectedVariantId,
  onSelect,
}) {
  const { settings } = useStore()
  const currency = settings?.currency || 'BDT'

  if (!variants.length) return null

  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-gray-900">
        Select Option <span className="text-red-500">*</span>
      </label>
      <div className="flex flex-wrap gap-2.5">
        {variants.map((variant) => {
          const isSelected = variant.id === selectedVariantId
          const outOfStock = Number(variant.stock) <= 0
          const diff = Number(variant.priceDiff || 0)

          return (
            <button
              key={variant.id}
              type="button"
              disabled={outOfStock}
              onClick={() => onSelect(variant)}
              className={`px-3.5 py-2 rounded-lg border text-sm font-medium transition-all flex items-center gap-1.5 ${
                outOfStock
                  ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed line-through'
                  : isSelected
                  ? 'border-primary-600 bg-primary-50 text-primary-700 ring-1 ring-primary-600 cursor-pointer'
                  : 'border-gray-300 bg-white text-gray-800 hover:border-primary-400 cursor-pointer'
              }`}
            >
              <span>
                {variant.name}: {variant.value}
              </span>
              {diff !== 0 && (
                <span className="text-xs text-gray-500">
                  ({diff > 0 ? `+${formatPrice(diff, currency)}` : formatPrice(diff, currency)})
                </span>
              )}
              {!outOfStock && (
                <span className="text-xs text-gray-400">({variant.stock})</span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
