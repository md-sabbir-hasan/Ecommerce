// src/pages/CartPage.jsx
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ShoppingCart, AlertCircle } from 'lucide-react'
import StoreLayout from '../components/layout/StoreLayout'
import PageMeta from '../components/common/PageMeta'
import CartItem from '../components/cart/CartItem'
import EmptyState from '../components/common/EmptyState'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { useCart } from '../context/CartContext'
import { useStore } from '../context/StoreContext'
import { formatPrice } from '../utils/formatters'

export default function CartPage() {
  const {
    items,
    subtotal,
    hasUnavailableItems,
    revalidating,
    revalidationNotices,
    updateQuantity,
    removeItem,
    revalidateCart,
  } = useCart()
  const { settings } = useStore()
  const currency = settings?.currency || 'BDT'

  useEffect(() => {
    revalidateCart()
  }, [revalidateCart])

  return (
    <StoreLayout>
      <PageMeta title="Shopping Cart" description="Review your shopping cart items." />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">Shopping Cart</h1>

        {revalidationNotices.length > 0 && (
          <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 space-y-1">
            <div className="flex items-center gap-2 font-semibold">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <span>Cart Updated</span>
            </div>
            <ul className="list-disc list-inside text-xs sm:text-sm space-y-0.5">
              {revalidationNotices.map((n, idx) => (
                <li key={idx}>{n}</li>
              ))}
            </ul>
          </div>
        )}

        {revalidating && items.length > 0 && (
          <LoadingSpinner label="Verifying latest prices and stock..." />
        )}

        {!items.length ? (
          <EmptyState
            icon={ShoppingCart}
            title="Your cart is empty"
            description="Browse our store and add products to your cart."
            actionLabel="Browse Products"
            actionTo="/"
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => (
                <CartItem
                  key={`${item.productId}-${item.variantId || 'base'}`}
                  item={item}
                  onUpdateQuantity={updateQuantity}
                  onRemove={removeItem}
                />
              ))}
            </div>

            <div className="card space-y-4">
              <h2 className="text-lg font-bold text-gray-900">Cart Summary</h2>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Subtotal</span>
                <span className="font-bold text-gray-900 text-base">
                  {formatPrice(subtotal, currency)}
                </span>
              </div>
              <p className="text-xs text-gray-500">
                Delivery charges are calculated at checkout based on your delivery area.
              </p>

              {hasUnavailableItems ? (
                <p className="text-xs text-red-600 font-medium">
                  Please remove unavailable items before proceeding to checkout.
                </p>
              ) : (
                <Link
                  to="/checkout"
                  className="btn-primary w-full py-3 text-center inline-flex items-center justify-center gap-2"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}

              <Link
                to="/"
                className="block text-center text-sm font-medium text-gray-600 hover:text-primary-600"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        )}
      </div>
    </StoreLayout>
  )
}
