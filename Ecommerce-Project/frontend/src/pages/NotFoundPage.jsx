// src/pages/NotFoundPage.jsx
import { Link } from 'react-router-dom'
import { Home } from 'lucide-react'
import StoreLayout from '../components/layout/StoreLayout'
import PageMeta from '../components/common/PageMeta'

export default function NotFoundPage() {
  return (
    <StoreLayout>
      <PageMeta title="Page Not Found" />
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 py-16">
        <h1 className="text-7xl font-bold text-primary-600 mb-3">404</h1>
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">Page Not Found</h2>
        <p className="text-gray-500 mb-8 max-w-md">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link to="/" className="btn-primary inline-flex items-center gap-2">
          <Home className="h-4 w-4" />
          Back to Home
        </Link>
      </div>
    </StoreLayout>
  )
}
