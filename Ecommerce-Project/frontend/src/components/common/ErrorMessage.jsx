// src/components/common/ErrorMessage.jsx
import { AlertCircle } from 'lucide-react'

export default function ErrorMessage({ message, onRetry }) {
  if (!message) return null
  return (
    <div
      className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      role="alert"
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
        <p className="text-sm font-medium">{message}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="text-sm font-semibold text-red-700 hover:text-red-900 underline shrink-0 self-start sm:self-center cursor-pointer"
        >
          Try again
        </button>
      )}
    </div>
  )
}
