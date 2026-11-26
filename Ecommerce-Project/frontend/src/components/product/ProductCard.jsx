// src/components/product/ProductCard.jsx
import { Link } from 'react-router-dom'
import { Package } from 'lucide-react'
import PriceDisplay from './PriceDisplay'

export default function ProductCard({ product }) {
  const primaryImage =
    product.images?.find((img) => img.isPrimary)?.url || product.images?.[0]?.url
  const inStock = Number(product.stock) > 0
  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice !== undefined &&
    Number(product.discountPrice) < Number(product.price)

  return (
    <article className="bg-white rounded-xl border border-gray-200 overflow-hidden flex flex-col hover:shadow-md transition-shadow">
      <Link
        to={`/product/${product.slug}`}
        className="relative aspect-square bg-gray-100 block overflow-hidden group"
      >
        {primaryImage ? (
          <img
            src={primaryImage}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <Package className="h-12 w-12" />
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {hasDiscount && product.discountPercent > 0 && (
            <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-600 text-white shadow-sm">
              {product.discountPercent}% OFF
            </span>
          )}
          {!inStock && (
            <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-gray-900/80 text-white">
              Out of Stock
            </span>
          )}
        </div>
      </Link>

      <div className="p-4 flex-1 flex flex-col">
        {product.category?.name && (
          <span className="text-xs font-medium text-primary-600 mb-1">
            {product.category.name}
          </span>
        )}
        <Link
          to={`/product/${product.slug}`}
          className="font-semibold text-gray-900 hover:text-primary-600 transition-colors line-clamp-2 mb-1.5"
        >
          {product.name}
        </Link>
        {product.shortDescription && (
          <p className="text-xs text-gray-500 line-clamp-2 mb-3">{product.shortDescription}</p>
        )}

        <div className="mt-auto pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
          <PriceDisplay price={product.price} discountPrice={product.discountPrice} />
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="mt-3 w-full text-center btn-primary text-sm py-2"
        >
          {inStock ? 'View Details' : 'Out of Stock'}
        </Link>
      </div>
    </article>
  )
}
