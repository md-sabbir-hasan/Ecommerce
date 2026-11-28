// src/components/product/ProductGallery.jsx
import { useState } from 'react'
import { Package } from 'lucide-react'

export default function ProductGallery({ images = [], productName = '' }) {
  const sorted = [...images].sort((a, b) => {
    if (a.isPrimary !== b.isPrimary) return a.isPrimary ? -1 : 1
    return (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
  })
  const [selectedIdx, setSelectedIdx] = useState(0)
  const activeImage = sorted[selectedIdx] || sorted[0]

  if (sorted.length === 0) {
    return (
      <div className="aspect-square rounded-2xl bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-400">
        <Package className="h-16 w-16" />
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="aspect-square rounded-2xl bg-white border border-gray-200 overflow-hidden">
        <img
          src={activeImage.url}
          alt={activeImage.altText || productName}
          className="w-full h-full object-cover"
        />
      </div>

      {sorted.length > 1 && (
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
          {sorted.map((img, idx) => (
            <button
              key={img.id || idx}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              aria-label={`View image ${idx + 1}`}
              className={`aspect-square rounded-lg overflow-hidden border-2 cursor-pointer transition-all ${
                idx === selectedIdx
                  ? 'border-primary-600 ring-2 ring-primary-100'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <img
                src={img.url}
                alt={img.altText || `${productName} ${idx + 1}`}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
