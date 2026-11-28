// src/pages/CheckoutPage.jsx
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, ShoppingCart, Truck } from 'lucide-react'
import StoreLayout from '../components/layout/StoreLayout'
import PageMeta from '../components/common/PageMeta'
import CheckoutForm from '../components/checkout/CheckoutForm'
import OrderSummary from '../components/checkout/OrderSummary'
import EmptyState from '../components/common/EmptyState'
import ErrorMessage from '../components/common/ErrorMessage'
import { useCart } from '../context/CartContext'
import { useStore } from '../context/StoreContext'
import { placeOrder } from '../api/orderApi'
import {
  formatPrice,
  getErrorMessage,
  isValidBdPhone,
  normalizeBdPhone,
} from '../utils/formatters'

export default function CheckoutPage() {
  const { items, subtotal, hasUnavailableItems, revalidateCart, clearCart } = useCart()
  const { settings } = useStore()
  const currency = settings?.currency || 'BDT'

  const [form, setForm] = useState({
    name: '',
    phone: '',
    district: 'Dhaka',
    address: '',
    deliveryArea: 'INSIDE_DHAKA',
    note: '',
  })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [confirmedOrder, setConfirmedOrder] = useState(null)
  const [confirmedPhone, setConfirmedPhone] = useState('')

  useEffect(() => {
    revalidateCart()
  }, [revalidateCart])

  function handleChange(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  function validateForm() {
    const nextErrors = {}
    if (form.name.trim().length < 2) {
      nextErrors.name = 'Please enter your full name (at least 2 characters).'
    }
    if (!isValidBdPhone(form.phone)) {
      nextErrors.phone = 'Enter a valid Bangladesh mobile number (e.g. 017XXXXXXXX).'
    }
    if (form.district.trim().length < 2) {
      nextErrors.district = 'Please enter your district.'
    }
    if (form.address.trim().length < 5) {
      nextErrors.address = 'Please enter your full delivery address (at least 5 characters).'
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (submitting) return
    if (!validateForm()) return

    setSubmitting(true)
    setSubmitError(null)

    try {
      const validationResult = await revalidateCart()
      if (!validationResult.valid || validationResult.items.length === 0) {
        setSubmitError('Some items in your cart are unavailable or out of stock. Please review your cart.')
        setSubmitting(false)
        return
      }

      const normalizedPhone = normalizeBdPhone(form.phone)
      const payload = {
        customer: {
          name: form.name.trim(),
          phone: normalizedPhone,
          address: form.address.trim(),
          district: form.district.trim(),
        },
        deliveryArea: form.deliveryArea,
        paymentMethod: 'CASH_ON_DELIVERY',
        ...(form.note.trim() && { note: form.note.trim() }),
        items: validationResult.items.map((item) => ({
          productId: item.productId,
          variantId: item.variantId || null,
          quantity: item.quantity,
        })),
      }

      const res = await placeOrder(payload)
      const order = res.data?.data
      setConfirmedOrder(order)
      setConfirmedPhone(normalizedPhone)
      clearCart()
    } catch (err) {
      setSubmitError(getErrorMessage(err, 'Failed to place order. Please try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  if (confirmedOrder) {
    return (
      <StoreLayout>
        <PageMeta title="Order Confirmed" />
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
          <div className="card text-center space-y-5">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Order Placed Successfully!</h1>
              <p className="text-sm text-gray-600 mt-1">
                Thank you for your order. Please save your order number for tracking.
              </p>
            </div>

            <div className="rounded-xl bg-gray-50 border border-gray-200 p-4 text-left space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Order Number:</span>
                <span className="font-bold text-gray-900">{confirmedOrder.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Status:</span>
                <span className="font-semibold text-amber-700">{confirmedOrder.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Subtotal:</span>
                <span>{formatPrice(confirmedOrder.subtotal, currency)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Delivery Charge:</span>
                <span>{formatPrice(confirmedOrder.deliveryCharge, currency)}</span>
              </div>
              <div className="flex justify-between border-t border-gray-200 pt-2 font-bold text-base text-gray-900">
                <span>Total Payable (COD):</span>
                <span>{formatPrice(confirmedOrder.total, currency)}</span>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                to={`/track-order?orderNumber=${encodeURIComponent(
                  confirmedOrder.orderNumber
                )}&phone=${encodeURIComponent(confirmedPhone)}`}
                className="btn-primary inline-flex items-center gap-2"
              >
                <Truck className="h-4 w-4" />
                Track This Order
              </Link>
              <Link to="/" className="btn-secondary">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </StoreLayout>
    )
  }

  return (
    <StoreLayout>
      <PageMeta title="Checkout" description="Complete your Cash on Delivery order." />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">Checkout</h1>

        {!items.length ? (
          <EmptyState
            icon={ShoppingCart}
            title="Your cart is empty"
            description="Add a product to your cart before checking out."
            actionLabel="Browse Products"
            actionTo="/"
          />
        ) : (
          <div className="space-y-6">
            {submitError && <ErrorMessage message={submitError} />}
            {hasUnavailableItems && (
              <ErrorMessage message="One or more items in your cart are unavailable. Please update your cart first." />
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              <div className="lg:col-span-2">
                <CheckoutForm
                  form={form}
                  errors={errors}
                  submitting={submitting}
                  disabled={hasUnavailableItems}
                  onChange={handleChange}
                  onSubmit={handleSubmit}
                />
              </div>
              <div>
                <OrderSummary
                  items={items}
                  subtotal={subtotal}
                  deliveryArea={form.deliveryArea}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </StoreLayout>
  )
}
