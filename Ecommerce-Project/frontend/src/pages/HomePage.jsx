// src/pages/HomePage.jsx
import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Banknote, Truck, ShieldCheck, Search, X } from 'lucide-react'
import StoreLayout from '../components/layout/StoreLayout'
import PageMeta from '../components/common/PageMeta'
import HeroBanner from '../components/home/HeroBanner'
import CategoryCard from '../components/home/CategoryCard'
import ProductGrid from '../components/product/ProductGrid'
import ErrorMessage from '../components/common/ErrorMessage'
import { getCategories } from '../api/categoryApi'
import { getProducts } from '../api/productApi'
import { useStore } from '../context/StoreContext'
import { storeConfig } from '../config/storeConfig'
import { formatPrice, getErrorMessage } from '../utils/formatters'

const BENEFIT_ICONS = {
  cod: Banknote,
  delivery: Truck,
  transparent: ShieldCheck,
}

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { settings } = useStore()

  const search = searchParams.get('search') || ''
  const selectedCategory = searchParams.get('category') || ''
  const sortParam = searchParams.get('sort') || 'createdAt:desc'
  const page = Math.max(1, Number(searchParams.get('page')) || 1)

  const [categories, setCategories] = useState([])
  const [catError, setCatError] = useState(null)

  const [products, setProducts] = useState([])
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 })
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [prodError, setProdError] = useState(null)

  const [featuredProducts, setFeaturedProducts] = useState([])
  const [localSearch, setLocalSearch] = useState(search)

  useEffect(() => {
    setLocalSearch(search)
  }, [search])

  useEffect(() => {
    getCategories()
      .then((res) => setCategories(res.data?.data || []))
      .catch((err) => setCatError(getErrorMessage(err, 'Failed to load categories')))
  }, [])

  useEffect(() => {
    getProducts({ featured: 'true', limit: 4 })
      .then((res) => setFeaturedProducts(res.data?.data?.items || []))
      .catch(() => {
        // Non-critical section
      })
  }, [])

  const fetchProducts = useCallback(() => {
    setLoadingProducts(true)
    setProdError(null)
    const [sortBy, sortOrder] = sortParam.split(':')
    getProducts({
      page,
      limit: 12,
      ...(search && { search }),
      ...(selectedCategory && { category: selectedCategory }),
      sortBy: sortBy || 'createdAt',
      sortOrder: sortOrder || 'desc',
    })
      .then((res) => {
        const data = res.data?.data
        setProducts(data?.items || [])
        setPagination(data?.pagination || { page: 1, totalPages: 1, total: 0 })
      })
      .catch((err) => setProdError(getErrorMessage(err, 'Failed to load products')))
      .finally(() => setLoadingProducts(false))
  }, [page, search, selectedCategory, sortParam])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  function updateParam(updates) {
    const next = new URLSearchParams(searchParams)
    Object.entries(updates).forEach(([k, v]) => {
      if (!v) next.delete(k)
      else next.set(k, String(v))
    })
    setSearchParams(next)
  }

  function handleCategorySelect(slug) {
    updateParam({ category: selectedCategory === slug ? '' : slug, page: 1 })
  }

  function handleSearchSubmit(e) {
    e.preventDefault()
    updateParam({ search: localSearch.trim(), page: 1 })
  }

  const discountedProducts = products.filter(
    (p) => p.discountPrice !== null && Number(p.discountPrice) < Number(p.price)
  )

  return (
    <StoreLayout>
      <PageMeta
        title="Home"
        description={storeConfig.tagline}
      />

      <HeroBanner />

      {/* Categories */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Shop by Category</h2>
            {selectedCategory && (
              <button
                type="button"
                onClick={() => updateParam({ category: '', page: 1 })}
                className="text-sm font-medium text-primary-600 hover:underline cursor-pointer"
              >
                Show all
              </button>
            )}
          </div>
          {catError && <ErrorMessage message={catError} />}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {categories.map((cat) => (
              <CategoryCard
                key={cat.id}
                category={cat}
                isSelected={selectedCategory === cat.slug}
                onSelect={handleCategorySelect}
              />
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      {featuredProducts.length > 0 && !search && !selectedCategory && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5">Featured Products</h2>
          <ProductGrid products={featuredProducts} />
        </section>
      )}

      {/* Main Product Catalog */}
      <section id="catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">All Products</h2>
            <p className="text-sm text-gray-500 mt-0.5">
              {pagination.total} {pagination.total === 1 ? 'product' : 'products'} available
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="search"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search in catalog..."
                aria-label="Search in catalog"
                className="input-field pl-9 pr-8 w-56 sm:w-64 bg-white"
              />
              <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              {search && (
                <button
                  type="button"
                  onClick={() => updateParam({ search: '', page: 1 })}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </form>

            <select
              aria-label="Sort products"
              value={sortParam}
              onChange={(e) => updateParam({ sort: e.target.value, page: 1 })}
              className="input-field w-auto bg-white cursor-pointer"
            >
              <option value="createdAt:desc">Newest First</option>
              <option value="price:asc">Price: Low to High</option>
              <option value="price:desc">Price: High to Low</option>
              <option value="name:asc">Name: A to Z</option>
            </select>
          </div>
        </div>

        <ProductGrid
          products={products}
          loading={loadingProducts}
          error={prodError}
          onRetry={fetchProducts}
        />

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => updateParam({ page: page - 1 })}
              className="btn-secondary text-sm disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="text-sm text-gray-600 px-3">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => updateParam({ page: page + 1 })}
              className="btn-secondary text-sm disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        )}
      </section>

      {/* Promotional / Discounted Deals */}
      {discountedProducts.length > 0 && !search && !selectedCategory && (
        <section className="bg-white border-t border-gray-200 py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5">Special Offers</h2>
            <ProductGrid products={discountedProducts.slice(0, 4)} />
          </div>
        </section>
      )}

      {/* Benefits & Delivery Info */}
      <section className="bg-gray-100 border-t border-gray-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {storeConfig.benefits.map((b) => {
              const Icon = BENEFIT_ICONS[b.id] || ShieldCheck
              return (
                <div key={b.id} className="card flex items-start gap-4">
                  <div className="w-11 h-11 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center shrink-0">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">{b.title}</h3>
                    <p className="text-sm text-gray-600">{b.description}</p>
                  </div>
                </div>
              )
            })}
          </div>

          {settings?.insideDhakaCharge !== null && (
            <div className="mt-6 card bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold text-gray-900">Delivery Charges</h3>
                <p className="text-sm text-gray-600">
                  Inside Dhaka: {formatPrice(settings.insideDhakaCharge, settings.currency)} •
                  Outside Dhaka: {formatPrice(settings.outsideDhakaCharge, settings.currency)}
                  {settings.freeDeliveryMinOrder !== null &&
                    ` • Free delivery on orders above ${formatPrice(
                      settings.freeDeliveryMinOrder,
                      settings.currency
                    )}`}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full shrink-0">
                <ShieldCheck className="h-4 w-4" />
                Cash on Delivery
              </span>
            </div>
          )}
        </div>
      </section>
    </StoreLayout>
  )
}
