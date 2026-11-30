// src/components/product/AddToCartButton.jsx
import { ShoppingCart, Check } from 'lucide-react'

export default function AddToCartButton({
  disabled = false,
  added = false,
  onClick,
  label = 'Add to Cart',
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-semibold text-sm transition-colors ${
        disabled
          ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
          : added
          ? 'bg-emerald-600 text-white cursor-pointer'
          : 'bg-primary-600 hover:bg-primary-700 text-white cursor-pointer'
      }`}
    >
      {added ? (
        <>
          <Check className="h-4 w-4" />
          <span>Added to Cart</span>
        </>
      ) : (
        <>
          <ShoppingCart className="h-4 w-4" />
          <span>{label}</span>
        </>
      )}
    </button>
  )
}
