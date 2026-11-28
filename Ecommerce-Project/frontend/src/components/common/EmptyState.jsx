// src/components/common/EmptyState.jsx
import { PackageOpen } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function EmptyState({
  icon: Icon = PackageOpen,
  title = 'Nothing found',
  description = '',
  actionLabel,
  actionTo,
  onAction,
}) {
  return (
    <div className="card text-center py-12 px-6 max-w-lg mx-auto">
      <div className="w-12 h-12 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center mx-auto mb-4">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-1">{title}</h3>
      {description && <p className="text-sm text-gray-500 mb-6">{description}</p>}
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn-primary">
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button type="button" onClick={onAction} className="btn-primary">
          {actionLabel}
        </button>
      )}
    </div>
  )
}
