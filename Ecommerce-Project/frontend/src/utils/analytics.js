// src/utils/analytics.js — GTM, GA4 & Facebook Pixel loader with CAPI event_id deduplication

const loadedScripts = {
  gtm: null,
  ga4: null,
  fbPixel: null,
}

export function generateEventId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return `evt_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
}

export function getCookie(name) {
  if (typeof document === 'undefined') return null
  const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`))
  return match ? decodeURIComponent(match[2]) : null
}

export function getTrackingContext(eventId) {
  return {
    eventId: eventId || generateEventId(),
    fbp: getCookie('_fbp'),
    fbc: getCookie('_fbc'),
    sourceUrl: typeof window !== 'undefined' ? window.location.href : null,
  }
}

export function initStoreAnalytics({ gtmId, ga4MeasurementId, fbPixelId }) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return

  // 1. Google Tag Manager
  if (gtmId && loadedScripts.gtm !== gtmId) {
    loadedScripts.gtm = gtmId
    window.dataLayer = window.dataLayer || []
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' })
    const s = document.createElement('script')
    s.async = true
    s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`
    document.head.appendChild(s)
  }

  // 2. GA4 (gtag.js)
  if (ga4MeasurementId && loadedScripts.ga4 !== ga4MeasurementId) {
    loadedScripts.ga4 = ga4MeasurementId
    window.dataLayer = window.dataLayer || []
    if (!window.gtag) {
      window.gtag = function gtag() {
        window.dataLayer.push(arguments)
      }
    }
    window.gtag('js', new Date())
    window.gtag('config', ga4MeasurementId)
    const s = document.createElement('script')
    s.async = true
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4MeasurementId)}`
    document.head.appendChild(s)
  }

  // 3. Facebook Pixel
  if (fbPixelId && loadedScripts.fbPixel !== fbPixelId) {
    loadedScripts.fbPixel = fbPixelId
    if (!window.fbq) {
      const n = function () {
        if (n.callMethod) n.callMethod.apply(n, arguments)
        else n.queue.push(arguments)
      }
      if (!window._fbq) window._fbq = n
      n.push = n
      n.loaded = true
      n.version = '2.0'
      n.queue = []
      window.fbq = n
      const s = document.createElement('script')
      s.async = true
      s.src = 'https://connect.facebook.net/en_US/fbevents.js'
      document.head.appendChild(s)
    }
    window.fbq('init', fbPixelId)
    window.fbq('track', 'PageView')
  }
}

export function trackViewContent(product, currency = 'BDT') {
  if (!product || typeof window === 'undefined') return
  const value = Number(product.effectivePrice ?? product.price ?? 0)
  const eventId = generateEventId()

  if (window.fbq) {
    window.fbq(
      'track',
      'ViewContent',
      {
        content_ids: [product.id],
        content_name: product.name,
        content_type: 'product',
        value,
        currency,
      },
      { eventID: eventId }
    )
  }

  if (window.gtag) {
    window.gtag('event', 'view_item', {
      currency,
      value,
      items: [{ item_id: product.id, item_name: product.name, price: value }],
    })
  }
}

export function trackInitiateCheckout({ product, variant, quantity, total, currency = 'BDT' }) {
  if (!product || typeof window === 'undefined') return
  const eventId = generateEventId()

  if (window.fbq) {
    window.fbq(
      'track',
      'InitiateCheckout',
      {
        content_ids: [product.id],
        content_name: product.name,
        num_items: quantity,
        value: Number(total),
        currency,
      },
      { eventID: eventId }
    )
  }

  if (window.gtag) {
    window.gtag('event', 'begin_checkout', {
      currency,
      value: Number(total),
      items: [
        {
          item_id: product.id,
          item_name: product.name,
          item_variant: variant ? `${variant.name}: ${variant.value}` : undefined,
          quantity,
        },
      ],
    })
  }
}

export function trackPurchase({ order, eventId, currency = 'BDT' }) {
  if (!order || typeof window === 'undefined') return
  const total = Number(order.total || 0)

  // Deduplicates with server-side Meta CAPI via matching eventID
  if (window.fbq) {
    window.fbq(
      'track',
      'Purchase',
      {
        value: total,
        currency,
        order_id: order.orderNumber,
        content_type: 'product',
        contents: (order.items || []).map((it) => ({
          id: it.productId,
          quantity: it.quantity,
          item_price: Number(it.unitPrice),
        })),
      },
      { eventID: eventId || order.orderNumber }
    )
  }

  // Deduplicates with GA4 Measurement Protocol via transaction_id
  if (window.gtag) {
    window.gtag('event', 'purchase', {
      transaction_id: order.orderNumber,
      value: total,
      shipping: Number(order.deliveryCharge || 0),
      currency,
      items: (order.items || []).map((it) => ({
        item_id: it.productId,
        item_name: it.productName,
        item_variant: it.variantInfo || undefined,
        price: Number(it.unitPrice),
        quantity: it.quantity,
      })),
    })
  }

  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({
    event: 'purchase',
    event_id: eventId,
    ecommerce: {
      transaction_id: order.orderNumber,
      value: total,
      shipping: Number(order.deliveryCharge || 0),
      currency,
    },
  })
}
