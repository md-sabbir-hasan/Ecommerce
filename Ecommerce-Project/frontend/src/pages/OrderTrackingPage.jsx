// src/pages/OrderTrackingPage.jsx
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import StoreLayout from '../components/layout/StoreLayout'
import PageMeta from '../components/common/PageMeta'
import OrderTrackingForm from '../components/order/OrderTrackingForm'
import { trackOrder } from '../api/orderApi'
import { getErrorMessage, isValidBdPhone, normalizeBdPhone } from '../utils/formatters'

export default function OrderTrackingPage() {
  const [searchParams] = useSearchParams()
  const initialOrder = searchParams.get('orderNumber') || ''
  const initialPhone = searchParams.get('phone') || ''

  const [orderNumber, setOrderNumber] = useState(initialOrder)
  const [phone, setPhone] = useState(initialPhone)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [order, setOrder] = useState(null)

  async function performTrack(num, ph) {
    const trimmedNum = num.trim()
    if (!trimmedNum) {
      setError('Please enter your order number.')
      return
    }
    if (!isValidBdPhone(ph)) {
      setError('Please enter a valid Bangladesh mobile number (01XXXXXXXXX).')
      return
    }

    setLoading(true)
    setError(null)
    try {
      const res = await trackOrder(trimmedNum, normalizeBdPhone(ph))
      setOrder(res.data?.data || null)
    } catch (err) {
      setOrder(null)
      setError(getErrorMessage(err, 'Order not found or phone number does not match.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (initialOrder && initialPhone && isValidBdPhone(initialPhone)) {
      performTrack(initialOrder, initialPhone)
    }
  }, [initialOrder, initialPhone])

  function handleSubmit(e) {
    e.preventDefault()
    performTrack(orderNumber, phone)
  }

  return (
    <StoreLayout>
      <PageMeta
        title="Track Order"
        description="Track your order status using your order number and mobile number."
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Track Your Order</h1>
          <p className="text-sm text-gray-600 mt-1">
            Enter your order number and the mobile number used during checkout.
          </p>
        </div>

        <OrderTrackingForm
          orderNumber={orderNumber}
          phone={phone}
          onOrderNumberChange={setOrderNumber}
          onPhoneChange={setPhone}
          onSubmit={handleSubmit}
          loading={loading}
          error={error}
          order={order}
        />
      </div>
    </StoreLayout>
  )
}
