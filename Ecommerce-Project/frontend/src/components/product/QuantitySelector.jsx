// src/components/product/QuantitySelector.jsx
import { Minus, Plus } from 'lucide-react'

export default function QuantitySelector({
  quantity,
  maxStock = 99,
  onChange,
  disabled = false,
}) {
  const safeMax = Math.max(1, Number(maxStock) || 1)

  return (
    <div className="inline-flex items-center border border-gray-300 rounded-lg bg-white">
      <button
        type="button"
        disabled={disabled || quantity <= 1}
        onClick={() => onChange(Math.max(1, quantity - 1))}
        aria-label="Decrease quantity"
        className="p-2 text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed rounded-l-lg cursor-pointer"
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className="px-4 py-1.5 text-sm font-semibold text-gray-900 min-w-[2.5rem] text-center">
        {quantity}
      </span>
      <button
        type="button"
        disabled={disabled || quantity >= safeMax}
        onClick={() => onChange(Math.min(safeMax, quantity + 1))}
        aria-label="Increase quantity"
        className="p-2 text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed rounded-r-lg cursor-pointer"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  )
}
