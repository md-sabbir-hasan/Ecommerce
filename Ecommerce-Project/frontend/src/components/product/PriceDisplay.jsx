// src/components/product/PriceDisplay.jsx
import { formatPrice } from '../../utils/formatters'
import { useStore } from '../../context/StoreContext'

export default function PriceDisplay({
  price,
  discountPrice,
  priceDiff = 0,
  size = 'md',
}) {
  const { settings } = useStore()
  const currency = settings?.currency || 'BDT'

  const reg = Math.max(0, Number(price || 0) + Number(priceDiff || 0))
  const hasDiscount = discountPrice !== null && discountPrice !== undefined && Number(discountPrice) < Number(price)
  const eff = hasDiscount
    ? Math.max(0, Number(discountPrice) + Number(priceDiff || 0))
    : reg
  const discountPercent = hasDiscount && reg > 0 ? Math.round(((reg - eff) / reg) * 100) : 0

  const mainClass =
    size === 'lg'
      ? 'text-2xl sm:text-3xl font-bold text-gray-900'
      : 'text-lg font-bold text-gray-900'

  return (
    <div className="flex flex-wrap items-baseline gap-2">
      <span className={mainClass}>{formatPrice(eff, currency)}</span>
      {hasDiscount && (
        <>
          <span className="text-sm text-gray-400 line-through">{formatPrice(reg, currency)}</span>
          {discountPercent > 0 && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-700">
              -{discountPercent}%
            </span>
          )}
        </>
      )}
    </div>
  )
}
