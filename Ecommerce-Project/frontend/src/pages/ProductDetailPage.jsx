// src/pages/ProductDetailPage.jsx
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, XCircle, Zap } from 'lucide-react'
import StoreLayout from '../components/layout/StoreLayout'
import PageMeta from '../components/common/PageMeta'
import LoadingSpinner from '../components/common/LoadingSpinner'
import ErrorMessage from '../components/common/ErrorMessage'
import ProductGallery from '../components/product/ProductGallery'
import PriceDisplay from '../components/product/PriceDisplay'
import VariantSelector from '../components/product/VariantSelector'
import QuantitySelector from '../components/product/QuantitySelector'
import AddToCartButton from '../components/product/AddToCartButton'
import ProductGrid from '../components/product/ProductGrid'
import { getProductBySlug, getProducts } from '../api/productApi'
import { useCart } from '../context/CartContext'
import { getErrorMessage } from '../utils/formatters'

export default function ProductDetailPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { addItem } = useCart()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [related, setRelated] = useState([])

  const [selectedVariant, setSelectedVariant] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [addedFeedback, setAddedFeedback] = useState(false)
  const [actionError, setActionError] = useState(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)
    setSelectedVariant(null)
    setQuantity(1)
    setActionError(null)

    getProductBySlug(slug)
      .then((res) => {
        if (!active) return
        const p = res.data?.data
        setProduct(p)
        if (p?.variants?.length === 1 && p.variants[0].stock > 0) {
          setSelectedVariant(p.variants[0])
        }
        if (p?.category?.slug) {
          getProducts({ category: p.category.slug, limit: 4 })
            .then((relRes) => {
              if (!active) return
              const items = (relRes.data?.data?.items || []).filter((item) => item.id !== p.id)
              setRelated(items.slice(0, 4))
            })
            .catch(() => {})
        } else {
          setRelated([])
        }
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Product not found or unavailable.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [slug])

  const hasVariants = (product?.variants?.length || 0) > 0
  const availableStock = hasVariants
    ? selectedVariant
      ? Number(selectedVariant.stock)
      : 0
    : Number(product?.stock || 0)
  const isOutOfStock = hasVariants
    ? product?.variants.every((v) => Number(v.stock) <= 0)
    : Number(product?.stock || 0) <= 0

  function validateSelection() {
    if (!product || isOutOfStock) {
      setActionError('This product is currently out of stock.')
      return false
    }
    if (hasVariants && !selectedVariant) {
      setActionError('Please select an option before continuing.')
      return false
    }
    if (quantity < 1 || quantity > availableStock) {
      setActionError(`Please choose a quantity between 1 and ${availableStock}.`)
      return false
    }
    setActionError(null)
    return true
  }

  function handleAddToCart() {
    if (!validateSelection()) return
    addItem(product, selectedVariant, quantity)
    setAddedFeedback(true)
    setTimeout(() => setAddedFeedback(false), 2000)
  }

  function handleBuyNow() {
    if (!validateSelection()) return
    addItem(product, selectedVariant, quantity)
    navigate('/checkout')
  }

  return (
    <StoreLayout>
      <PageMeta
        title={product?.name || 'Product Details'}
        description={product?.shortDescription || product?.description || ''}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-primary-600 mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Store
        </Link>

        {loading && <LoadingSpinner label="Loading product details..." fullHeight />}
        {!loading && error && <ErrorMessage message={error} />}

        {!loading && product && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
              <ProductGallery images={product.images} productName={product.name} />

              <div className="space-y-6">
                <div>
                  {product.category?.name && (
                    <p className="text-xs font-semibold uppercase tracking-wider text-primary-600 mb-1.5">
                      {product.category.name}
                    </p>
                  )}
                  <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{product.name}</h1>
                  {product.sku && (
                    <p className="text-xs text-gray-500 mt-1">SKU: {selectedVariant?.sku || product.sku}</p>
                  )}
                </div>

                <PriceDisplay
                  price={product.price}
                  discountPrice={product.discountPrice}
                  priceDiff={selectedVariant?.priceDiff || 0}
                  size="lg"
                />

                {/* Stock Status */}
                <div className="flex items-center gap-2 text-sm">
                  {isOutOfStock ? (
                    <span className="inline-flex items-center gap-1.5 text-red-700 font-semibold">
                      <XCircle className="h-4 w-4" />
                      Out of Stock
                    </span>
                  ) : hasVariants && !selectedVariant ? (
                    <span className="text-gray-600">Select an option to view availability</span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
                      <CheckCircle2 className="h-4 w-4" />
                      In Stock ({availableStock} available)
                    </span>
                  )}
                </div>

                {product.shortDescription && (
                  <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                    {product.shortDescription}
                  </p>
                )}

                <VariantSelector
                  variants={product.variants}
                  selectedVariantId={selectedVariant?.id}
                  onSelect={(v) => {
                    setSelectedVariant(v)
                    setQuantity(1)
                    setActionError(null)
                  }}
                />

                {/* Quantity + Actions */}
                <div className="space-y-4 pt-2">
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-semibold text-gray-900">Quantity:</span>
                    <QuantitySelector
                      quantity={quantity}
                      maxStock={availableStock || 1}
                      onChange={setQuantity}
                      disabled={isOutOfStock || (hasVariants && !selectedVariant)}
                    />
                  </div>

                  {actionError && (
                    <p className="text-sm text-red-600 font-medium" role="alert">
                      {actionError}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-3">
                    <AddToCartButton
                      disabled={isOutOfStock}
                      added={addedFeedback}
                      onClick={handleAddToCart}
                    />
                    <button
                      type="button"
                      disabled={isOutOfStock}
                      onClick={handleBuyNow}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-semibold text-sm bg-gray-900 hover:bg-gray-800 text-white disabled:bg-gray-200 disabled:text-gray-500 disabled:cursor-not-allowed cursor-pointer transition-colors"
                    >
                      <Zap className="h-4 w-4" />
                      <span>Buy Now</span>
                    </button>
                  </div>
                </div>

                {/* Full Description */}
                {product.description && (
                  <div className="border-t border-gray-200 pt-6">
                    <h2 className="text-base font-bold text-gray-900 mb-2">Product Details</h2>
                    <p className="text-sm text-gray-600 whitespace-pre-line leading-relaxed">
                      {product.description}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {related.length > 0 && (
              <section className="mt-16 pt-10 border-t border-gray-200">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Related Products</h2>
                <ProductGrid products={related} />
              </section>
            )}
          </>
        )}
      </div>
    </StoreLayout>
  )
}
