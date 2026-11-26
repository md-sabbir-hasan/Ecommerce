// src/components/common/LoadingSpinner.jsx
import { Loader2 } from 'lucide-react'

export default function LoadingSpinner({ label = 'Loading...', fullHeight = false }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 text-gray-500 ${
        fullHeight ? 'min-h-[50vh]' : 'py-12'
      }`}
      role="status"
      aria-live="polite"
    >
      <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  )
}
