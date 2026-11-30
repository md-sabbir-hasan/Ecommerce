// src/components/home/CategoryCard.jsx
import { Tag } from 'lucide-react'

export default function CategoryCard({ category, isSelected, onSelect }) {
  const count = category._count?.products ?? null

  return (
    <button
      type="button"
      onClick={() => onSelect(category.slug)}
      className={`text-left rounded-xl border p-4 transition-all cursor-pointer flex items-center gap-3.5 ${
        isSelected
          ? 'border-primary-600 bg-primary-50 ring-1 ring-primary-600'
          : 'border-gray-200 bg-white hover:border-primary-300 hover:shadow-sm'
      }`}
    >
      <div
        className={`w-11 h-11 rounded-lg flex items-center justify-center shrink-0 overflow-hidden ${
          isSelected ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600'
        }`}
      >
        {category.imageUrl ? (
          <img
            src={category.imageUrl}
            alt={category.name}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        ) : (
          <Tag className="h-5 w-5" />
        )}
      </div>
      <div className="min-w-0">
        <p className="font-semibold text-sm text-gray-900 truncate">{category.name}</p>
        {count !== null && (
          <p className="text-xs text-gray-500">
            {count} {count === 1 ? 'product' : 'products'}
          </p>
        )}
      </div>
    </button>
  )
}
