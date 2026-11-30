// src/pages/HomePage.jsx — High-Converting Single Product Landing Page (inspired by nutriolifebd.com)
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckCircle2,
  ShieldCheck,
  Truck,
  Sparkles,
  Zap,
  Heart,
  Moon,
  Star,
  ChevronDown,
  Banknote,
  Loader2,
  Package,
  Award,
  PhoneCall,
} from 'lucide-react'
import StoreLayout from '../components/layout/StoreLayout'
import SectionShell from '../components/landing/SectionShell'
import CustomSection from '../components/landing/CustomSection'
import SectionRenderer from '../components/landing/SectionRenderer'
import { gridColsClass, resolveSectionStyle } from '../utils/siteStyle'
import PageMeta from '../components/common/PageMeta'
import LoadingSpinner from '../components/common/LoadingSpinner'
import ErrorMessage from '../components/common/ErrorMessage'
import ProductGallery from '../components/product/ProductGallery'
import QuantitySelector from '../components/product/QuantitySelector'
import { getPublicLandingPage } from '../api/landingPageApi'
import { placeOrder } from '../api/orderApi'
import {
  captureIncompleteOrder,
  getDraftSessionId,
  resetDraftSessionId,
} from '../api/incompleteOrderApi'
import { useStore } from '../context/StoreContext'
import { storeConfig } from '../config/storeConfig'
import {
  formatPrice,
  getErrorMessage,
  isValidBdPhone,
  normalizeBdPhone,
} from '../utils/formatters'
import {
  generateEventId,
  getTrackingContext,
  initStoreAnalytics,
  trackInitiateCheckout,
  trackPurchase,
  trackViewContent,
} from '../utils/analytics'

const BENEFIT_ICONS = {
  zap: Zap,
  heart: Heart,
  shield: ShieldCheck,
  moon: Moon,
}

export default function HomePage() {
  const { settings, siteConfig, isPreview, previewLanding } = useStore()
  const currency = settings?.currency || 'BDT'

  const [landingPage, setLandingPage] = useState(null)
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [selectedVariant, setSelectedVariant] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [openFaqIdx, setOpenFaqIdx] = useState(0)

  const [form, setForm] = useState({
    name: '',
    phone: '',
    district: 'Dhaka',
    address: '',
    deliveryArea: 'INSIDE_DHAKA',
    note: '',
    website: '', // honeypot field
  })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [confirmedOrder, setConfirmedOrder] = useState(null)
  const [confirmedPhone, setConfirmedPhone] = useState('')

  const checkoutTrackedRef = useRef(false)

  // Initialize GTM / GA4 / FB Pixel once settings load
  useEffect(() => {
    if (!isPreview && (settings?.gtmId || settings?.ga4MeasurementId || settings?.fbPixelId)) {
      initStoreAnalytics({
        gtmId: settings.gtmId,
        ga4MeasurementId: settings.ga4MeasurementId,
        fbPixelId: settings.fbPixelId,
      })
    }
  }, [isPreview, settings?.gtmId, settings?.ga4MeasurementId, settings?.fbPixelId])

  // Load dynamic landing page content + linked product
  const loadLandingPage = () => {
    setLoading(true)
    setError(null)
    getPublicLandingPage()
      .then((res) => {
        const data = res.data?.data || null
        const p = data?.product || null
        setLandingPage(data)
        setProduct(p)
        if (p) {
          if (!isPreview) trackViewContent(p, currency)
          const firstAvailable = p.variants?.find((v) => v.isActive && v.stock > 0) || p.variants?.[0]
          if (firstAvailable) setSelectedVariant(firstAvailable)
        }
      })
      .catch((err) => {
        setError(getErrorMessage(err, 'Failed to load landing page content'))
      })
      .finally(() => {
        setLoading(false)
      })
  }

  useEffect(() => {
    loadLandingPage()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currency])

  const pricing = useMemo(() => {
    if (!product) return { unitPrice: 0, regularPrice: 0, subtotal: 0, deliveryCharge: 0, total: 0 }
    const baseEffective = Number(product.effectivePrice ?? product.price ?? 0)
    const baseRegular = Number(product.price ?? 0)
    const diff = selectedVariant ? Number(selectedVariant.priceDiff || 0) : 0
    const unitPrice = Math.max(0, baseEffective + diff)
    const regularPrice = Math.max(0, baseRegular + diff)
    const subtotal = unitPrice * quantity

    const freeMin =
      settings?.freeDeliveryMinOrder !== null && settings?.freeDeliveryMinOrder !== undefined
        ? Number(settings.freeDeliveryMinOrder)
        : null
    const rawDelivery =
      form.deliveryArea === 'INSIDE_DHAKA'
        ? Number(settings?.insideDhakaCharge ?? 60)
        : Number(settings?.outsideDhakaCharge ?? 120)
    const deliveryCharge = freeMin !== null && subtotal >= freeMin ? 0 : rawDelivery

    return {
      unitPrice,
      regularPrice,
      subtotal,
      deliveryCharge,
      total: subtotal + deliveryCharge,
    }
  }, [product, selectedVariant, quantity, form.deliveryArea, settings])

  // Debounced incomplete order capture while visitor fills checkout form
  useEffect(() => {
    if (!product || confirmedOrder) return
    const hasInput =
      form.name.trim().length >= 2 ||
      form.phone.trim().length >= 6 ||
      form.address.trim().length >= 5
    if (!hasInput) return

    const timer = setTimeout(() => {
      captureIncompleteOrder({
        sessionId: getDraftSessionId(),
        customerName: form.name.trim() || null,
        phone: form.phone.trim() || null,
        address: form.address.trim() || null,
        district: form.district.trim() || null,
        deliveryArea: form.deliveryArea,
        note: form.note.trim() || null,
        website: form.website || '',
        items: [
          {
            productId: product.id,
            variantId: selectedVariant?.id || null,
            productName: product.name,
            variantLabel: selectedVariant ? `${selectedVariant.name}: ${selectedVariant.value}` : null,
            quantity,
            unitPrice: pricing.unitPrice,
          },
        ],
        subtotal: pricing.subtotal,
        deliveryCharge: pricing.deliveryCharge,
        total: pricing.total,
      }).catch(() => {
        // Non-blocking background draft capture
      })
    }, 900)

    return () => clearTimeout(timer)
  }, [
    product,
    confirmedOrder,
    form.name,
    form.phone,
    form.district,
    form.address,
    form.deliveryArea,
    form.note,
    form.website,
    selectedVariant,
    quantity,
    pricing.unitPrice,
    pricing.subtotal,
    pricing.deliveryCharge,
    pricing.total,
  ])

  function handleFormChange(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
    if (!isPreview && !checkoutTrackedRef.current && product && (name === 'name' || name === 'phone')) {
      checkoutTrackedRef.current = true
      trackInitiateCheckout({
        product,
        variant: selectedVariant,
        quantity,
        total: pricing.total,
        currency,
      })
    }
  }

  function handleSelectOffer(variant) {
    setSelectedVariant(variant)
    setQuantity(1)
    const el = document.getElementById('checkout-form')
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  function validateForm() {
    const nextErrors = {}
    if (form.name.trim().length < 2) {
      nextErrors.name = 'Please enter your full name (at least 2 characters).'
    }
    if (!isValidBdPhone(form.phone)) {
      nextErrors.phone = 'Enter a valid Bangladesh mobile number (01XXXXXXXXX).'
    }
    if (form.district.trim().length < 2) {
      nextErrors.district = 'Please enter your district.'
    }
    if (form.address.trim().length < 5) {
      nextErrors.address = 'Please enter your full delivery address (min 5 characters).'
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  async function handleOrderSubmit(e) {
    e.preventDefault()
    if (isPreview) {
      setSubmitError('Orders are disabled in preview mode.')
      return
    }
    if (submitting || !product) return
    if (!validateForm()) return

    setSubmitting(true)
    setSubmitError(null)

    try {
      const normalizedPhone = normalizeBdPhone(form.phone)
      const eventId = generateEventId()
      const tracking = getTrackingContext(eventId)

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
        website: form.website,
        sessionId: getDraftSessionId(),
        tracking,
        items: [
          {
            productId: product.id,
            variantId: selectedVariant?.id || null,
            quantity,
          },
        ],
      }

      const res = await placeOrder(payload)
      const order = res.data?.data
      setConfirmedOrder(order)
      setConfirmedPhone(normalizedPhone)
      resetDraftSessionId()
      trackPurchase({ order, eventId, currency })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      setSubmitError(getErrorMessage(err, 'Failed to place order. Please try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <StoreLayout>
        <LoadingSpinner label="Loading product..." fullHeight />
      </StoreLayout>
    )
  }

  if (error || !product || !landingPage) {
    return (
      <StoreLayout>
        <div className="max-w-3xl mx-auto px-4 py-16">
          <ErrorMessage
            message={error || 'No active landing page product is currently published.'}
            onRetry={loadLandingPage}
          />
        </div>
      </StoreLayout>
    )
  }

  if (confirmedOrder) {
    return (
      <StoreLayout>
        <PageMeta title="Order Confirmed" />
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-14">
          <div className="bg-white rounded-3xl border border-emerald-200 shadow-lg p-8 text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                Order Confirmed
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-3">
                Thank You, {confirmedOrder.shippingName}!
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Your Cash on Delivery order has been received. Our team will verify and ship shortly.
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 text-left space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Order Number</span>
                <span className="font-bold text-slate-900">{confirmedOrder.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Subtotal</span>
                <span>{formatPrice(confirmedOrder.subtotal, currency)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Delivery Charge</span>
                <span>{formatPrice(confirmedOrder.deliveryCharge, currency)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2.5 text-base font-bold text-emerald-900">
                <span>Total Payable (COD)</span>
                <span>{formatPrice(confirmedOrder.total, currency)}</span>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                to={`/track-order?orderNumber=${encodeURIComponent(
                  confirmedOrder.orderNumber
                )}&phone=${encodeURIComponent(confirmedPhone)}`}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm transition-colors"
              >
                <Truck className="h-4 w-4" />
                Track This Order
              </Link>
              <button
                type="button"
                onClick={() => setConfirmedOrder(null)}
                className="px-6 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-sm cursor-pointer"
              >
                Back to Store
              </button>
            </div>
          </div>
        </div>
      </StoreLayout>
    )
  }

  const lc = product.landingContent || {}
  // In admin preview the unsaved editor data replaces the saved page
  const lp = previewLanding ? { ...landingPage, ...previewLanding } : landingPage
  const hero = lp.heroSection || {}
  const productSec = lp.productSection || {}
  const benefitsSec = lp.benefits || {}
  const featuresSec = lp.features || {}
  const offerSec = lp.offerSection || {}
  const reviewsSec = lp.reviewsSection || {}
  const faqSec = lp.faqSection || {}

  const benefits = Array.isArray(benefitsSec.items) ? benefitsSec.items : []
  const features = Array.isArray(featuresSec.items) ? featuresSec.items : []
  const ingredients = Array.isArray(lc.ingredients) ? lc.ingredients : []
  const usageSteps = Array.isArray(lc.usageSteps) ? lc.usageSteps : []
  const reviews = (Array.isArray(reviewsSec.items) ? reviewsSec.items : []).filter(
    (r) => r.visible !== false
  )
  const faqs = Array.isArray(faqSec.items) ? faqSec.items : []
  const sectionOrder = Array.isArray(lp.sectionOrder)
    ? lp.sectionOrder
    : ['hero', 'benefits', 'features', 'product', 'offer', 'reviews', 'faq']
  const trustBadges = Array.isArray(lc.trustBadges)
    ? lc.trustBadges
    : [
        { title: '100% Natural', subtitle: 'Pure herbal extracts' },
        { title: 'Cash on Delivery', subtitle: 'Pay on parcel arrival' },
        { title: 'Fast Shipping', subtitle: 'All 64 districts in BD' },
        { title: 'Quality Tested', subtitle: 'Sealed batch guarantee' },
      ]

  const variants = (product.variants || []).filter((v) => v.isActive)
  const availableStock = selectedVariant ? Number(selectedVariant.stock) : Number(product.stock)
  const isOutOfStock = variants.length > 0
    ? variants.every((v) => Number(v.stock) <= 0)
    : Number(product.stock) <= 0

  const heroGalleryImages =
    hero.bannerImage && !product.images?.some((img) => img.url === hero.bannerImage)
      ? [{ url: hero.bannerImage, altText: hero.title || product.name, isPrimary: true }, ...(product.images || [])]
      : product.images

  const heroSt = resolveSectionStyle(hero.style)
  const productSt = resolveSectionStyle(productSec.style)
  const benefitsSt = resolveSectionStyle(benefitsSec.style)
  const featuresSt = resolveSectionStyle(featuresSec.style)
  const offerSt = resolveSectionStyle(offerSec.style)
  const reviewsSt = resolveSectionStyle(reviewsSec.style)
  const faqSt = resolveSectionStyle(faqSec.style)
  const checkoutCfg = siteConfig?.checkout || {}
  const checkoutSt = resolveSectionStyle(checkoutCfg.style)

  const customMap = {}
  ;(Array.isArray(siteConfig?.customSections) ? siteConfig.customSections : []).forEach((cs) => {
    if (cs && cs.visible !== false) customMap[cs.id] = <CustomSection key={cs.id} section={cs} />
  })

  const v2SectionsMap = {}
  const engineSections = Array.isArray(siteConfig?.sections)
    ? siteConfig.sections
    : Array.isArray(lp.siteConfig?.sections)
    ? lp.siteConfig.sections
    : []
  engineSections.forEach((sec) => {
    if (sec?.id) {
      v2SectionsMap[sec.id] = (
        <SectionRenderer
          key={sec.id}
          section={sec}
          context={{ product, pricing, selectedVariant, handleSelectOffer, currency }}
        />
      )
    }
  })

  const sectionsMap = {
    hero: hero.visible !== false && (
      <SectionShell key="hero" id="hero" st={heroSt} className="py-10 sm:py-16 bg-gradient-to-b from-emerald-50/80 via-[#fafaf5] to-white border-b border-emerald-100" innerClassName="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Hero Copy */}
            <div className={`lg:col-span-6 space-y-6 ${hero.imagePosition === 'left' ? 'lg:order-2' : ''}`} style={heroSt.body.textAlign ? { textAlign: heroSt.body.textAlign } : undefined}>
              {hero.badge && (
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold tracking-wide">
                  <Sparkles className="h-3.5 w-3.5 text-emerald-700" />
                  <span>{hero.badge}</span>
                </div>
              )}

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 leading-[1.12] tracking-tight" style={heroSt.title}>
                {hero.title || product.name}
              </h1>

              {hero.subtitle && (
                <p className="text-base sm:text-lg text-slate-700 font-medium leading-relaxed" style={heroSt.subtitle}>
                  {hero.subtitle}
                </p>
              )}

              {hero.description && (
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed" style={heroSt.body}>
                  {hero.description}
                </p>
              )}

              {/* Price Highlight */}
              <div className="flex flex-wrap items-baseline gap-3 bg-white border border-emerald-200 rounded-2xl p-4 shadow-sm">
                <span className="text-3xl font-extrabold text-emerald-800">
                  {formatPrice(pricing.unitPrice, currency)}
                </span>
                {pricing.regularPrice > pricing.unitPrice && (
                  <>
                    <span className="text-lg text-slate-400 line-through">
                      {formatPrice(pricing.regularPrice, currency)}
                    </span>
                    <span className="text-xs font-bold bg-rose-100 text-rose-700 px-2.5 py-1 rounded-full">
                      Save {formatPrice(pricing.regularPrice - pricing.unitPrice, currency)} Today
                    </span>
                  </>
                )}
              </div>

              {/* Hero CTAs */}
              <div className="flex flex-wrap gap-3">
                <a
                  href="#checkout-form"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-base shadow-lg shadow-emerald-700/20 transition-all"
                  style={heroSt.accent}
                >
                  <Banknote className="h-5 w-5" />
                  <span>{hero.ctaText || 'Order Now — Cash on Delivery'}</span>
                </a>
                {variants.length > 0 && hero.showSecondaryCta !== false && (
                  <a
                    href="#offers"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white border border-slate-300 hover:border-emerald-600 text-slate-800 font-semibold text-sm transition-colors"
                  >
                    {hero.secondaryCtaText || 'View Combo Offers'}
                  </a>
                )}
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {trustBadges.map((b, i) => (
                  <div
                    key={i}
                    className="rounded-xl bg-white/90 border border-slate-200 p-3 text-center"
                  >
                    <p className="text-xs font-bold text-emerald-900">{b.title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{b.subtitle}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Hero Product / Banner Gallery */}
            <div className={`lg:col-span-6 ${hero.imagePosition === 'left' ? 'lg:order-1' : ''}`}>
              <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-xl border border-emerald-100">
                <ProductGallery images={heroGalleryImages} productName={product.name} />
              </div>
            </div>
          </div>
      </SectionShell>
    ),

    benefits: benefitsSec.visible !== false && benefits.length > 0 && (
      <SectionShell key="benefits" id="benefits" st={benefitsSt} className="py-16 bg-white" innerClassName="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12" style={benefitsSt.head}>
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700" style={benefitsSt.eyebrow}>
              {benefitsSec.eyebrow || `Why Choose ${product.name}`}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2" style={benefitsSt.title}>
              {benefitsSec.title || 'Targeted Daily Support You Can Feel'}
            </h2>
            {benefitsSec.subtitle && (
              <p className="text-sm text-slate-600 mt-2" style={benefitsSt.subtitle}>{benefitsSec.subtitle}</p>
            )}
          </div>

          <div className={`grid ${gridColsClass(benefitsSec.columns, 4)} gap-6`}>
            {benefits.map((b, i) => {
              const Icon = BENEFIT_ICONS[b.icon] || CheckCircle2
              return (
                <div
                  key={b.id || i}
                  className={`rounded-2xl border border-emerald-100 bg-emerald-50/40 p-6 space-y-3 hover:shadow-md transition-shadow ${benefitsSt.cardClass}`}
                  style={benefitsSt.card}
                >
                  {b.image ? (
                    <img
                      src={b.image}
                      alt={b.title}
                      loading="lazy"
                      className="w-16 h-16 rounded-xl object-cover border border-emerald-100"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-xl bg-emerald-700 text-white flex items-center justify-center" style={benefitsSt.accent}>
                      <Icon className="h-5 w-5" />
                    </div>
                  )}
                  <h3 className="font-bold text-slate-900 text-base">{b.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed" style={benefitsSt.body}>{b.description}</p>
                </div>
              )
            })}
          </div>
      </SectionShell>
    ),

    features: featuresSec.visible !== false && features.length > 0 && (
      <SectionShell key="features" id="features" st={featuresSt} className="py-16 bg-slate-50 border-t border-slate-100" innerClassName="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12" style={featuresSt.head}>
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700" style={featuresSt.eyebrow}>
              {featuresSec.eyebrow || 'Why It Stands Out'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2" style={featuresSt.title}>
              {featuresSec.title || 'Quality & Purity Without Compromise'}
            </h2>
            {featuresSec.subtitle && (
              <p className="text-sm text-slate-600 mt-2" style={featuresSt.subtitle}>{featuresSec.subtitle}</p>
            )}
          </div>

          <div className={`grid ${gridColsClass(featuresSec.columns, 3)} gap-6`}>
            {features.map((feat, i) => (
              <div
                key={feat.id || i}
                className={`bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col ${featuresSt.cardClass}`}
                style={featuresSt.card}
              >
                {feat.image && (
                  <div className="aspect-video bg-slate-100 overflow-hidden">
                    <img
                      src={feat.image}
                      alt={feat.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="p-6 space-y-2 flex-1">
                  <h3 className="font-bold text-slate-900 text-lg">{feat.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed" style={featuresSt.body}>{feat.description}</p>
                </div>
              </div>
            ))}
          </div>
      </SectionShell>
    ),

    product: productSec.visible !== false && (
      <SectionShell key="product" id="product-details" st={productSt} className="py-16 bg-[#fafaf5] border-y border-emerald-100" innerClassName="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className={usageSteps.length > 0 ? 'lg:col-span-7 space-y-4' : 'lg:col-span-12 space-y-4 max-w-3xl'}>
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-700" style={productSt.eyebrow}>
                {productSec.eyebrow || 'Product Details'}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900" style={productSt.title}>
                {productSec.title || product.name}
              </h2>
              {productSec.subtitle && (
                <p className="text-sm font-medium text-emerald-800" style={productSt.subtitle}>{productSec.subtitle}</p>
              )}
              <p className="text-slate-600 leading-relaxed whitespace-pre-line" style={productSt.body}>
                {product.description || product.shortDescription}
              </p>
              <div className="flex flex-wrap items-baseline gap-3 pt-1">
                <span className="text-2xl font-extrabold text-emerald-800">
                  {formatPrice(product.effectivePrice ?? product.price, currency)}
                </span>
                {product.discountPrice && Number(product.discountPrice) < Number(product.price) && (
                  <span className="text-base text-slate-400 line-through">
                    {formatPrice(product.price, currency)}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-4 pt-2 text-sm font-medium text-emerald-900">
                <span className="inline-flex items-center gap-1.5">
                  <Award className="h-4 w-4 text-emerald-700" />
                  Authentic Sealed Pack
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="h-4 w-4 text-emerald-700" />
                  Nationwide Delivery
                </span>
              </div>
            </div>

            {usageSteps.length > 0 && (
              <div className="lg:col-span-5 bg-white rounded-3xl border border-emerald-200 p-6 sm:p-8 space-y-5 shadow-sm">
                <h3 className="text-lg font-extrabold text-slate-900">{productSec.usageTitle || 'How to Use Daily'}</h3>
                <div className="space-y-4">
                  {usageSteps.map((u, i) => (
                    <div key={i} className="flex items-start gap-4">
                      <span className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-xs flex items-center justify-center shrink-0">
                        {u.step || `0${i + 1}`}
                      </span>
                      <div>
                        <p className="font-bold text-slate-900 text-sm">{u.title}</p>
                        <p className="text-xs text-slate-600 mt-0.5">{u.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {ingredients.length > 0 && (
            <div id="ingredients">
              <div className="text-center max-w-2xl mx-auto mb-8" style={productSt.head}>
                <span className="text-xs font-bold uppercase tracking-widest text-emerald-700" style={productSt.eyebrow}>
                  {productSec.ingredientsEyebrow || 'Clean Botanical Formula'}
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
                  {productSec.ingredientsTitle || 'Key Natural Ingredients'}
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {ingredients.map((ing, i) => (
                  <div
                    key={i}
                    className="bg-white rounded-2xl border border-slate-200 p-6 flex items-start justify-between gap-4 hover:border-emerald-300 transition-colors"
                  >
                    <div className="space-y-1.5">
                      <h4 className="font-bold text-slate-900 text-base">{ing.name}</h4>
                      <p className="text-sm text-slate-600">{ing.benefit}</p>
                    </div>
                    {ing.amount && (
                      <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold shrink-0">
                        {ing.amount}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
      </SectionShell>
    ),

    offer: offerSec.visible !== false && (
      <SectionShell key="offer" id="offers" st={offerSt} className="py-16 bg-emerald-950 text-white" innerClassName="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {offerSec.image && (
            <img
              src={offerSec.image}
              alt={offerSec.title || 'Offer'}
              loading="lazy"
              className="mx-auto mb-8 max-h-64 w-auto max-w-full rounded-2xl object-contain"
            />
          )}
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2" style={offerSt.head}>
            {offerSec.badge && (
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-300" style={offerSt.eyebrow}>
                {offerSec.badge}
              </span>
            )}
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-2" style={offerSt.title}>
              {offerSec.title || 'Choose Your Package & Save More'}
            </h2>
            {offerSec.description && (
              <p className="text-sm text-emerald-100/80" style={offerSt.subtitle}>{offerSec.description}</p>
            )}
            {offerSec.discountText && (
              <div className="inline-block mt-2 px-4 py-1.5 rounded-full bg-amber-400 text-slate-950 text-xs font-extrabold">
                {offerSec.discountText}
              </div>
            )}
          </div>

          {variants.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {variants.map((v, idx) => {
                const offerPrice = Math.max(
                  0,
                  Number(product.effectivePrice ?? product.price) + Number(v.priceDiff || 0)
                )
                const isSelected = selectedVariant?.id === v.id
                const soldOut = Number(v.stock) <= 0
                return (
                  <div
                    key={v.id}
                    className={`rounded-2xl p-6 border-2 flex flex-col justify-between transition-all ${
                      isSelected
                        ? 'bg-white text-slate-900 border-emerald-400 shadow-2xl scale-[1.01]'
                        : 'bg-emerald-900/60 text-white border-emerald-800 hover:border-emerald-500'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-xs font-bold uppercase px-2.5 py-1 rounded-full ${
                            idx === 1
                              ? 'bg-amber-400 text-slate-950'
                              : isSelected
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-emerald-800 text-emerald-100'
                          }`}
                        >
                          {idx === 1 ? 'Most Popular' : v.name}
                        </span>
                        <span className="text-xs opacity-75">
                          {soldOut ? 'Out of stock' : `${v.stock} available`}
                        </span>
                      </div>
                      <h3 className="text-xl font-extrabold">{v.value}</h3>
                      <div className="text-3xl font-extrabold text-emerald-500">
                        {formatPrice(offerPrice, currency)}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={soldOut}
                      onClick={() => handleSelectOffer(v)}
                      className={`mt-6 w-full py-3 rounded-xl font-bold text-sm cursor-pointer transition-colors disabled:opacity-40 ${
                        isSelected
                          ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                          : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                      }`}
                    >
                      {soldOut ? 'Out of Stock' : isSelected ? 'Selected — Order Below' : 'Select This Offer'}
                    </button>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="text-center" style={offerSt.head}>
              <a
                href="#checkout-form"
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm transition-colors"
              >
                {offerSec.ctaText || 'Order Now'}
              </a>
            </div>
          )}
      </SectionShell>
    ),

    reviews: reviewsSec.visible !== false && reviews.length > 0 && (
      <SectionShell key="reviews" id="reviews" st={reviewsSt} className="py-16 bg-[#fafaf5]" innerClassName="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12" style={reviewsSt.head}>
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700" style={reviewsSt.eyebrow}>
              {reviewsSec.eyebrow || 'Customer Feedback'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2" style={reviewsSt.title}>
              {reviewsSec.title || 'Trusted by Customers Across Bangladesh'}
            </h2>
            {reviewsSec.subtitle && (
              <p className="text-sm text-slate-600 mt-2" style={reviewsSt.subtitle}>{reviewsSec.subtitle}</p>
            )}
          </div>

          <div className={`grid ${gridColsClass(reviewsSec.columns, 3)} gap-6`}>
            {reviews.map((rev, i) => (
              <div
                key={rev.id || i}
                className={`bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm ${reviewsSt.cardClass}`}
                style={reviewsSt.card}
              >
                <div className="flex gap-1 text-amber-400">
                  {Array.from({ length: rev.rating || 5 }).map((_, s) => (
                    <Star key={s} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-slate-700 leading-relaxed" style={reviewsSt.body}>&ldquo;{rev.comment}&rdquo;</p>
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {rev.avatar && (
                      <img
                        src={rev.avatar}
                        alt={rev.name}
                        loading="lazy"
                        className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900">{rev.name}</p>
                      <p className="text-slate-500">{rev.location}</p>
                    </div>
                  </div>
                  {rev.verified !== false && (
                    <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full">
                      Verified Buyer
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
      </SectionShell>
    ),

    faq: faqSec.visible !== false && faqs.length > 0 && (
      <SectionShell key="faq" id="faq" st={faqSt} className="py-16 bg-white border-t border-slate-100" innerClassName="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10" style={faqSt.head}>
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700" style={faqSt.eyebrow}>
              {faqSec.eyebrow || 'Common Questions'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2" style={faqSt.title}>
              {faqSec.title || 'Frequently Asked Questions'}
            </h2>
            {faqSec.subtitle && (
              <p className="text-sm text-slate-600 mt-2" style={faqSt.subtitle}>{faqSec.subtitle}</p>
            )}
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIdx === idx
              return (
                <div
                  key={faq.id || idx}
                  className={`rounded-2xl border border-slate-200 overflow-hidden bg-slate-50/50 ${faqSt.cardClass}`}
                  style={faqSt.card}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-slate-900 text-sm sm:text-base cursor-pointer"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`h-5 w-5 text-slate-500 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed" style={faqSt.body}>
                      {faq.answer}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
      </SectionShell>
    ),
  }

  return (
    <StoreLayout>
      <PageMeta
        title={hero.title || product.name}
        description={hero.subtitle || product.shortDescription || storeConfig.tagline}
      />

      {sectionOrder.map((secKey) => sectionsMap[secKey] || customMap[secKey] || v2SectionsMap[secKey] || null)}

      {/* 8. EMBEDDED CHECKOUT FORM */}
      <SectionShell
        id="checkout-form"
        st={checkoutSt}
        className="py-16 bg-gradient-to-b from-emerald-50 to-white border-t border-emerald-200"
        innerClassName="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8"
      >
          <div className="text-center max-w-2xl mx-auto mb-10" style={checkoutSt.head}>
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700" style={checkoutSt.eyebrow}>
              {checkoutCfg.eyebrow || 'Quick Cash on Delivery Order'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2" style={checkoutSt.title}>
              {checkoutCfg.title || 'Complete Your Order in 30 Seconds'}
            </h2>
            <p className="text-sm text-slate-600 mt-1" style={checkoutSt.subtitle}>
              {checkoutCfg.subtitle ||
                'No advance payment required. Pay cash when the parcel reaches your doorstep.'}
            </p>
          </div>

          {submitError && (
            <div className="mb-6">
              <ErrorMessage message={submitError} />
            </div>
          )}

          <form
            onSubmit={handleOrderSubmit}
            noValidate
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* Honeypot anti-bot field (hidden from real users) */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="website-field">Website</label>
              <input
                id="website-field"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={handleFormChange}
              />
            </div>

            {/* Left 7 cols: Package + Customer Details */}
            <div className="lg:col-span-7 bg-white rounded-3xl border border-emerald-200 shadow-sm p-6 sm:p-8 space-y-6">
              {variants.length > 0 && (
                <div className="space-y-3">
                  <label className="block text-sm font-bold text-slate-900">
                    1. Select Your Package
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {variants.map((v) => {
                      const offerPrice = Math.max(
                        0,
                        Number(product.effectivePrice ?? product.price) + Number(v.priceDiff || 0)
                      )
                      const selected = selectedVariant?.id === v.id
                      const soldOut = Number(v.stock) <= 0
                      return (
                        <button
                          key={v.id}
                          type="button"
                          disabled={soldOut}
                          onClick={() => {
                            setSelectedVariant(v)
                            setQuantity(1)
                          }}
                          className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer disabled:opacity-40 ${
                            selected
                              ? 'border-emerald-700 bg-emerald-50 text-emerald-950'
                              : 'border-slate-200 hover:border-emerald-300'
                          }`}
                        >
                          <div className="text-xs font-bold">{v.value}</div>
                          <div className="text-sm font-extrabold text-emerald-700 mt-1">
                            {formatPrice(offerPrice, currency)}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between border-y border-slate-100 py-3">
                <span className="text-sm font-bold text-slate-900">Quantity</span>
                <QuantitySelector
                  quantity={quantity}
                  maxStock={Math.max(1, availableStock)}
                  onChange={setQuantity}
                  disabled={isOutOfStock}
                />
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900">{checkoutCfg.deliveryTitle || '2. Delivery Information'}</h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="landing-name" className="block text-xs font-semibold text-slate-700 mb-1">
                      Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="landing-name"
                      name="name"
                      type="text"
                      required
                      value={form.name}
                      onChange={handleFormChange}
                      placeholder="Your full name"
                      className="input-field"
                    />
                    {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name}</p>}
                  </div>

                  <div>
                    <label htmlFor="landing-phone" className="block text-xs font-semibold text-slate-700 mb-1">
                      Mobile Number <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="landing-phone"
                      name="phone"
                      type="tel"
                      required
                      value={form.phone}
                      onChange={handleFormChange}
                      placeholder="01XXXXXXXXX"
                      className="input-field"
                    />
                    {errors.phone && <p className="text-xs text-rose-600 mt-1">{errors.phone}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="landing-district" className="block text-xs font-semibold text-slate-700 mb-1">
                      District <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="landing-district"
                      name="district"
                      type="text"
                      list="landing-bd-districts"
                      required
                      value={form.district}
                      onChange={handleFormChange}
                      className="input-field"
                    />
                    <datalist id="landing-bd-districts">
                      {storeConfig.bdDistricts.map((d) => (
                        <option key={d} value={d} />
                      ))}
                    </datalist>
                    {errors.district && <p className="text-xs text-rose-600 mt-1">{errors.district}</p>}
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-slate-700 mb-1">
                      Delivery Area <span className="text-rose-500">*</span>
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { value: 'INSIDE_DHAKA', label: 'Inside Dhaka', charge: settings?.insideDhakaCharge ?? 60 },
                        { value: 'OUTSIDE_DHAKA', label: 'Outside Dhaka', charge: settings?.outsideDhakaCharge ?? 120 },
                      ].map((opt) => (
                        <label
                          key={opt.value}
                          className={`border rounded-lg px-3 py-2 text-xs cursor-pointer flex flex-col ${
                            form.deliveryArea === opt.value
                              ? 'border-emerald-700 bg-emerald-50 text-emerald-900 font-bold'
                              : 'border-slate-300 text-slate-700'
                          }`}
                        >
                          <input
                            type="radio"
                            name="deliveryArea"
                            value={opt.value}
                            checked={form.deliveryArea === opt.value}
                            onChange={handleFormChange}
                            className="sr-only"
                          />
                          <span>{opt.label}</span>
                          <span className="text-[11px] opacity-80">{formatPrice(opt.charge, currency)}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="landing-address" className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Delivery Address <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    id="landing-address"
                    name="address"
                    rows={2}
                    required
                    value={form.address}
                    onChange={handleFormChange}
                    placeholder="House no, road, area/thana..."
                    className="input-field"
                  />
                  {errors.address && <p className="text-xs text-rose-600 mt-1">{errors.address}</p>}
                </div>

                <div>
                  <label htmlFor="landing-note" className="block text-xs font-semibold text-slate-700 mb-1">
                    Order Note (Optional)
                  </label>
                  <input
                    id="landing-note"
                    name="note"
                    type="text"
                    value={form.note}
                    onChange={handleFormChange}
                    placeholder="Preferred delivery time or instruction..."
                    className="input-field"
                  />
                </div>
              </div>
            </div>

            {/* Right 5 cols: Order Summary + Confirm Button */}
            <div className="lg:col-span-5 bg-white rounded-3xl border border-emerald-200 shadow-sm p-6 sm:p-8 space-y-5 lg:sticky lg:top-24">
              <h3 className="text-lg font-extrabold text-slate-900">{checkoutCfg.summaryTitle || 'Your Order Summary'}</h3>

              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <div className="w-16 h-16 rounded-xl bg-slate-100 overflow-hidden shrink-0 flex items-center justify-center">
                  {product.images?.[0]?.url ? (
                    <img
                      src={product.images.find((i) => i.isPrimary)?.url || product.images[0].url}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Package className="h-6 w-6 text-slate-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-slate-900 text-sm truncate">{product.name}</p>
                  {selectedVariant && (
                    <p className="text-xs text-slate-500">{selectedVariant.value}</p>
                  )}
                  <p className="text-xs text-slate-500">Qty: {quantity}</p>
                </div>
                <div className="font-bold text-slate-900 text-sm">
                  {formatPrice(pricing.subtotal, currency)}
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>{formatPrice(pricing.subtotal, currency)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Delivery Charge</span>
                  <span>
                    {pricing.deliveryCharge === 0 ? (
                      <span className="text-emerald-700 font-bold">FREE</span>
                    ) : (
                      formatPrice(pricing.deliveryCharge, currency)
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-lg font-extrabold text-emerald-900 border-t border-slate-200 pt-3">
                  <span>Total Payable (COD)</span>
                  <span>{formatPrice(pricing.total, currency)}</span>
                </div>
              </div>

              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900 flex items-center gap-2.5">
                <Banknote className="h-5 w-5 text-emerald-700 shrink-0" />
                <span>{checkoutCfg.codNote || 'Pay 100% Cash on Delivery after receiving your parcel.'}</span>
              </div>

              <button
                type="submit"
                disabled={submitting || isOutOfStock}
                className="w-full py-4 px-6 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-base shadow-lg shadow-emerald-700/20 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer transition-colors"
              >
                {submitting && <Loader2 className="h-5 w-5 animate-spin" />}
                <span>
                  {isOutOfStock
                    ? 'Currently Out of Stock'
                    : submitting
                    ? 'Confirming Order...'
                    : `${checkoutCfg.buttonText || 'Confirm Order'} — ${formatPrice(pricing.total, currency)}`}
                </span>
              </button>

              {settings?.storePhone && (
                <div className="text-center text-xs text-slate-500 pt-1">
                  Need help ordering? Call{' '}
                  <a
                    href={`tel:${settings.storePhone}`}
                    className="font-bold text-emerald-700 hover:underline inline-flex items-center gap-1"
                  >
                    <PhoneCall className="h-3 w-3" />
                    {settings.storePhone}
                  </a>
                </div>
              )}
            </div>
          </form>
      </SectionShell>

      {/* Sticky Mobile Bottom CTA */}
      <div className="fixed bottom-0 inset-x-0 z-30 bg-white border-t border-emerald-200 px-4 py-2.5 flex items-center justify-between gap-3 md:hidden shadow-lg">
        <div>
          <p className="text-[11px] text-slate-500">Cash on Delivery</p>
          <p className="text-base font-extrabold text-emerald-800">
            {formatPrice(pricing.total, currency)}
          </p>
        </div>
        <a
          href="#checkout-form"
          className="px-5 py-2.5 rounded-xl bg-emerald-700 text-white font-bold text-sm"
        >
          Order Now
        </a>
      </div>
    </StoreLayout>
  )
}
