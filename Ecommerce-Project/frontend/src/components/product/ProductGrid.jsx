// src/components/product/ProductGrid.jsx
import ProductCard from './ProductCard'
import LoadingSpinner from '../common/LoadingSpinner'
import ErrorMessage from '../common/ErrorMessage'
import EmptyState from '../common/EmptyState'

export default function ProductGrid({
  products = [],
  loading = false,
  error = null,
  onRetry,
  emptyTitle = 'No products found',
  emptyDescription = 'Try adjusting your search or category filter.',
}) {
  if (loading) return <LoadingSpinner label="Loading products..." />
  if (error) return <ErrorMessage message={error} onRetry={onRetry} />
  if (!products.length) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}
