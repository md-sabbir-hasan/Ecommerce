// src/pages/admin/AdminLandingPagePage.jsx — Dynamic Landing Page CMS Editor
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Save,
  Loader2,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Upload,
  Eye,
  EyeOff,
  ExternalLink,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  Package,
  Star,
  HelpCircle,
  Tag,
  Layers,
  Phone,
  Palette,
  PanelTop,
  ShoppingCart,
  LayoutTemplate,
  History,
  MonitorSmartphone,
  Wand2,
  KeyRound,
} from 'lucide-react'
import {
  getAdminLandingPage,
  updateAdminLandingPage,
  restoreLandingRevision,
  uploadSingleImage,
} from '../../api/adminApi'
import { useStore } from '../../context/StoreContext'
import PageMeta from '../../components/common/PageMeta'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import ErrorMessage from '../../components/common/ErrorMessage'
import { getErrorMessage } from '../../utils/formatters'
import StyleEditor from '../../components/admin/landing/StyleEditor'
import LivePreview from '../../components/admin/landing/LivePreview'
import CustomBlocksTab from '../../components/admin/landing/CustomBlocksTab'
import RevisionsTab from '../../components/admin/landing/RevisionsTab'
import AIBuilderTab from '../../components/admin/landing/AIBuilderTab'
import AISettingsTab from '../../components/admin/landing/AISettingsTab'
import { getAIConfig } from '../../api/aiLandingPageApi'
import { ImageField, SelectField, TextField, ToggleField } from '../../components/admin/landing/fields'
import { ThemeTab, HeaderTab, CheckoutTab, FooterExtras } from '../../components/admin/landing/SiteTabs'
import { DEFAULT_NAV, DEFAULT_FOOTER_LINKS } from '../../utils/siteStyle'
import { getSectionMeta } from '../../components/landing/sectionRegistry'

const PREVIEW_SCROLL = {
  layout: 'top',
  theme: 'top',
  header: 'top',
  hero: 'hero',
  product: 'product-details',
  benefits: 'benefits',
  features: 'features',
  offer: 'offers',
  reviews: 'reviews',
  faq: 'faq',
  checkout: 'checkout-form',
  footer: 'bottom',
}

const SECTION_LABELS = {
  hero: 'Hero Section',
  benefits: 'Benefits',
  features: 'Features',
  product: 'Product Section',
  offer: 'Offer Section',
  reviews: 'Customer Reviews',
  faq: 'FAQ',
}

const EDITOR_TABS = [
  { id: 'layout', label: 'Section Order', icon: Layers },
  { id: 'theme', label: 'Theme', icon: Palette },
  { id: 'header', label: 'Header', icon: PanelTop },
  { id: 'hero', label: 'Hero', icon: Sparkles },
  { id: 'product', label: 'Product', icon: Package },
  { id: 'benefits', label: 'Benefits', icon: CheckCircle2 },
  { id: 'features', label: 'Features', icon: Layers },
  { id: 'offer', label: 'Offer', icon: Tag },
  { id: 'reviews', label: 'Reviews', icon: Star },
  { id: 'faq', label: 'FAQ', icon: HelpCircle },
  { id: 'custom', label: 'Custom Blocks', icon: LayoutTemplate },
  { id: 'checkout', label: 'Order Form', icon: ShoppingCart },
  { id: 'footer', label: 'Footer', icon: Phone },
  { id: 'revisions', label: 'History', icon: History },
  { id: 'ai-builder', label: 'AI Builder', icon: Wand2 },
  { id: 'ai-settings', label: 'AI Settings', icon: KeyRound },
]

function moveItem(arr, index, direction) {
  const target = index + direction
  if (target < 0 || target >= arr.length) return arr
  const next = [...arr]
  const [item] = next.splice(index, 1)
  next.splice(target, 0, item)
  return next
}

export default function AdminLandingPagePage() {
  const { settings } = useStore()
  const currency = settings?.currency || 'BDT'

  const [activeTab, setActiveTab] = useState('hero')
  const [products, setProducts] = useState([])
  const [form, setForm] = useState(null)
  const [productForm, setProductForm] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState(null)
  const [savedMsg, setSavedMsg] = useState(null)
  const [dirty, setDirty] = useState(false)
  const [uploadingKey, setUploadingKey] = useState(null)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [revisionPreview, setRevisionPreview] = useState(null) // { id, snapshot }
  const [historyRefresh, setHistoryRefresh] = useState(0)
  const [aiConfig, setAiConfig] = useState(null)

  const hydrateFromResponse = useCallback((data) => {
    const lp = data?.landingPage
    const prod = lp?.product || null
    setProducts(data?.products || [])
    setForm({
      productId: lp?.productId || prod?.id || '',
      sectionOrder: Array.isArray(lp?.sectionOrder)
        ? lp.sectionOrder
        : ['hero', 'benefits', 'features', 'product', 'offer', 'reviews', 'faq'],
      heroSection: lp?.heroSection || {
        visible: true,
        badge: '',
        title: '',
        subtitle: '',
        description: '',
        bannerImage: '',
        ctaText: 'Order Now — Cash on Delivery',
      },
      productSection: lp?.productSection || {
        visible: true,
        eyebrow: 'Product Details',
        title: '',
        subtitle: '',
      },
      benefits: lp?.benefits || {
        visible: true,
        eyebrow: 'Key Benefits',
        title: '',
        subtitle: '',
        items: [],
      },
      features: lp?.features || {
        visible: true,
        eyebrow: 'Why It Stands Out',
        title: '',
        subtitle: '',
        items: [],
      },
      offerSection: lp?.offerSection || {
        visible: true,
        badge: '',
        title: '',
        description: '',
        discountText: '',
        ctaText: 'Claim Offer Now',
      },
      reviewsSection: lp?.reviewsSection || {
        visible: true,
        eyebrow: 'Customer Feedback',
        title: '',
        subtitle: '',
        items: [],
      },
      faqSection: lp?.faqSection || {
        visible: true,
        eyebrow: 'Common Questions',
        title: '',
        subtitle: '',
        items: [],
      },
      footerSection: {
        visible: true,
        description: '',
        badgeText: '',
        phone: '',
        email: '',
        address: '',
        copyrightText: '',
        ...(lp?.footerSection || {}),
        links:
          Array.isArray(lp?.footerSection?.links) && lp.footerSection.links.length > 0
            ? lp.footerSection.links
            : DEFAULT_FOOTER_LINKS,
        social: Array.isArray(lp?.footerSection?.social) ? lp.footerSection.social : [],
      },
      siteConfig: {
        theme: lp?.siteConfig?.theme || {},
        header: {
          visible: true,
          sticky: true,
          logoType: 'icon',
          showStoreName: true,
          showTrackOrder: true,
          showPhone: true,
          ...(lp?.siteConfig?.header || {}),
          nav: lp?.siteConfig?.header ? lp.siteConfig.header.nav || [] : DEFAULT_NAV,
        },
        checkout: lp?.siteConfig?.checkout || {},
        customSections: Array.isArray(lp?.siteConfig?.customSections) ? lp.siteConfig.customSections : [],
        ...(lp?.siteConfig?.schemaVersion ? { schemaVersion: lp.siteConfig.schemaVersion } : {}),
        sections: Array.isArray(lp?.siteConfig?.sections) ? lp.siteConfig.sections : [],
        ...(lp?.siteConfig?.draft ? { draft: lp.siteConfig.draft } : {}),
      },
    })
    setProductForm(
      prod
        ? {
            name: prod.name || '',
            shortDescription: prod.shortDescription || '',
            description: prod.description || '',
            price: prod.price ?? '',
            discountPrice: prod.discountPrice ?? '',
          }
        : null
    )
    setDirty(false)
    setRevisionPreview(null)
  }, [])

  const loadLandingPage = useCallback(() => {
    setLoading(true)
    setError(null)
    getAdminLandingPage()
      .then((res) => hydrateFromResponse(res.data?.data))
      .catch((err) => setError(getErrorMessage(err, 'Failed to load landing page content')))
      .finally(() => setLoading(false))
  }, [hydrateFromResponse])

  useEffect(() => {
    loadLandingPage()
    getAIConfig()
      .then((res) => setAiConfig(res.data?.data || null))
      .catch(() => {})
  }, [loadLandingPage])

  // Unsaved changes browser warning
  useEffect(() => {
    if (!dirty) return undefined
    const handleBeforeUnload = (e) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [dirty])

  function updateSection(sectionKey, patch) {
    setDirty(true)
    setSavedMsg(null)
    setForm((prev) => ({
      ...prev,
      [sectionKey]: { ...prev[sectionKey], ...patch },
    }))
  }

  function updateSite(key, patch) {
    setDirty(true)
    setSavedMsg(null)
    setForm((prev) => ({
      ...prev,
      siteConfig: {
        ...prev.siteConfig,
        [key]: { ...(prev.siteConfig?.[key] || {}), ...patch },
      },
    }))
  }

  function updateSectionItems(sectionKey, updater) {
    setDirty(true)
    setSavedMsg(null)
    setForm((prev) => ({
      ...prev,
      [sectionKey]: {
        ...prev[sectionKey],
        items: updater(prev[sectionKey]?.items || []),
      },
    }))
  }

  async function handleImageUpload(file, key, onSuccess) {
    if (!file) return
    setUploadingKey(key)
    setSaveError(null)
    try {
      const res = await uploadSingleImage(file)
      const url = res.data?.data?.url
      if (url) {
        onSuccess(url)
        setDirty(true)
      }
    } catch (err) {
      setSaveError(getErrorMessage(err, 'Image upload failed'))
    } finally {
      setUploadingKey(null)
    }
  }

  async function handleSave(e) {
    if (e) e.preventDefault()
    if (saving || !form) return
    setSaving(true)
    setSaveError(null)
    setSavedMsg(null)

    try {
      const customIds = new Set((form.siteConfig?.customSections || []).map((b) => b.id))
      const engineIds = new Set((form.siteConfig?.sections || []).map((s) => s.id))
      const payload = {
        ...form,
        sectionOrder: form.sectionOrder.filter(
          (k) => (!k.startsWith('custom-') || customIds.has(k)) && (!k.startsWith('sec-') || engineIds.has(k))
        ),
        productId: form.productId || null,
        ...(productForm && {
          productUpdate: {
            name: productForm.name.trim(),
            shortDescription: productForm.shortDescription.trim() || null,
            description: productForm.description.trim() || null,
            price: Number(productForm.price),
            discountPrice:
              productForm.discountPrice === '' || productForm.discountPrice === null
                ? null
                : Number(productForm.discountPrice),
          },
        }),
      }
      const res = await updateAdminLandingPage(payload)
      hydrateFromResponse(res.data?.data)
      setSavedMsg('Landing page changes saved and published to storefront.')
      setHistoryRefresh((k) => k + 1)
    } catch (err) {
      setSaveError(getErrorMessage(err, 'Failed to save landing page changes'))
    } finally {
      setSaving(false)
    }
  }

  // What the live preview shows: the editor's unsaved data, or an older version being inspected
  const previewData = useMemo(() => {
    if (revisionPreview?.snapshot) return revisionPreview.snapshot
    if (!form) return null
    const {
      sectionOrder, heroSection, productSection, benefits, features,
      offerSection, reviewsSection, faqSection, footerSection, siteConfig,
    } = form
    return { sectionOrder, heroSection, productSection, benefits, features, offerSection, reviewsSection, faqSection, footerSection, siteConfig }
  }, [form, revisionPreview])

  if (loading) return <LoadingSpinner label="Loading Landing Page CMS..." fullHeight />
  if (error || !form) return <ErrorMessage message={error} onRetry={loadLandingPage} />

  const customBlocks = form?.siteConfig?.customSections || []
  const engineSections = form?.siteConfig?.sections || []

  function isSectionVisible(key) {
    if (key.startsWith('custom-')) return customBlocks.find((b) => b.id === key)?.visible !== false
    if (key.startsWith('sec-')) return engineSections.find((s) => s.id === key)?.visible !== false
    return sectionVisibilityMap[key]
  }

  function sectionLabel(key) {
    if (key.startsWith('sec-')) {
      const s = engineSections.find((x) => x.id === key)
      const meta = getSectionMeta(s?.type)
      const typeLabel = meta?.label || s?.type || 'Section'
      const title = s?.content?.title || s?.content?.name || ''
      return title ? `${typeLabel}: ${title}` : typeLabel
    }
    if (!key.startsWith('custom-')) return SECTION_LABELS[key] || key
    const b = customBlocks.find((x) => x.id === key)
    return `Custom: ${b?.name || b?.title || b?.type || 'block'}`
  }

  function setCustomBlocks(updater, orderUpdater) {
    setDirty(true)
    setSavedMsg(null)
    setForm((prev) => ({
      ...prev,
      sectionOrder: orderUpdater ? orderUpdater(prev.sectionOrder) : prev.sectionOrder,
      siteConfig: {
        ...prev.siteConfig,
        customSections: updater(prev.siteConfig?.customSections || []),
      },
    }))
  }

  function addCustomBlock(type) {
    const id = `custom-${Math.random().toString(36).slice(2, 8)}`
    const base = {
      id,
      type,
      name: '',
      visible: true,
      eyebrow: '',
      title: type === 'banner' ? 'Your headline here' : type === 'text' ? 'New section title' : '',
      subtitle: '',
      body: '',
      image: '',
      imageAlt: '',
      imagePosition: 'right',
      imageWidth: 'normal',
      buttonText: type === 'banner' ? 'Order Now' : '',
      buttonHref: type === 'banner' ? '/#checkout-form' : '',
    }
    setCustomBlocks((list) => [...list, base], (order) => [...order, id])
    return id
  }

  function updateCustomBlock(id, patch) {
    setCustomBlocks((list) => list.map((b) => (b.id === id ? { ...b, ...patch } : b)))
  }

  function deleteCustomBlock(id) {
    setCustomBlocks((list) => list.filter((b) => b.id !== id), (order) => order.filter((k) => k !== id))
  }

  function moveCustomBlock(id, dir) {
    setDirty(true)
    setForm((prev) => {
      const idx = prev.sectionOrder.indexOf(id)
      return idx < 0 ? prev : { ...prev, sectionOrder: moveItem(prev.sectionOrder, idx, dir) }
    })
  }

  const sectionVisibilityMap = {
    hero: form.heroSection?.visible !== false,
    benefits: form.benefits?.visible !== false,
    features: form.features?.visible !== false,
    product: form.productSection?.visible !== false,
    offer: form.offerSection?.visible !== false,
    reviews: form.reviewsSection?.visible !== false,
    faq: form.faqSection?.visible !== false,
  }

  function updateEngineSection(id, patch) {
    setDirty(true)
    setSavedMsg(null)
    setForm((prev) => ({
      ...prev,
      siteConfig: {
        ...prev.siteConfig,
        sections: (prev.siteConfig?.sections || []).map((s) => (s.id === id ? { ...s, ...patch } : s)),
      },
    }))
  }

  function deleteEngineSection(id) {
    setDirty(true)
    setSavedMsg(null)
    setForm((prev) => ({
      ...prev,
      sectionOrder: prev.sectionOrder.filter((k) => k !== id),
      siteConfig: {
        ...prev.siteConfig,
        sections: (prev.siteConfig?.sections || []).filter((s) => s.id !== id),
      },
    }))
  }

  function toggleSectionVisibilityByKey(key) {
    if (key.startsWith('custom-')) {
      updateCustomBlock(key, { visible: !isSectionVisible(key) })
      return
    }
    if (key.startsWith('sec-')) {
      updateEngineSection(key, { visible: !isSectionVisible(key) })
      return
    }
    const fieldMap = {
      hero: 'heroSection',
      benefits: 'benefits',
      features: 'features',
      product: 'productSection',
      offer: 'offerSection',
      reviews: 'reviewsSection',
      faq: 'faqSection',
    }
    const targetField = fieldMap[key]
    if (!targetField) return
    updateSection(targetField, { visible: !sectionVisibilityMap[key] })
  }

  async function handleRestoreRevision(id) {
    const res = await restoreLandingRevision(id)
    hydrateFromResponse(res.data?.data)
    setSavedMsg('Restored. The version you replaced is kept in History.')
    setHistoryRefresh((k) => k + 1)
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <PageMeta title="Landing Page CMS" />

      {/* Header + Save Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Landing Page CMS</h1>
          <p className="text-sm text-slate-500">
            Customize storefront sections, visibility, ordering, product pricing, and footer details.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {dirty && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
              <AlertTriangle className="h-3.5 w-3.5" />
              Unsaved changes
            </span>
          )}
          <button
            type="button"
            onClick={() => setPreviewOpen((o) => !o)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
              previewOpen
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
            }`}
          >
            <MonitorSmartphone className="h-3.5 w-3.5" />
            {previewOpen ? 'Hide Live Preview' : 'Live Preview'}
          </button>
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Preview Store
          </a>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {savedMsg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800 font-medium flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{savedMsg}</span>
        </div>
      )}
      {saveError && <ErrorMessage message={saveError} />}

      {revisionPreview && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900 flex flex-wrap items-center justify-between gap-3">
          <span>You are previewing an older version. Nothing is changed until you press Restore.</span>
          <button type="button" onClick={() => setRevisionPreview(null)} className="text-xs font-semibold underline cursor-pointer">
            Back to my current edits
          </button>
        </div>
      )}

      <div className={previewOpen ? 'grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_460px] gap-6 items-start' : ''}>
      <div className="space-y-6 min-w-0">
      {/* Section Tabs */}
      <div className="bg-white rounded-xl border border-slate-200 p-2 flex gap-1.5 overflow-x-auto">
        {EDITOR_TABS.map((tab) => {
          const Icon = tab.icon
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                active
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* TAB: Section Order & Visibility */}
      {activeTab === 'layout' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Section Order &amp; Visibility</h2>
            <p className="text-xs text-slate-500">
              Control the exact display order and visibility of sections on the storefront landing page.
            </p>
          </div>
          <div className="space-y-2">
            {form.sectionOrder.map((secKey, idx) => {
              const isVisible = isSectionVisible(secKey)
              return (
                <div
                  key={secKey}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 bg-slate-50"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <span className="font-semibold text-sm text-slate-900">
                      {sectionLabel(secKey)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleSectionVisibilityByKey(secKey)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                        isVisible
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {isVisible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                      {isVisible ? 'Visible' : 'Hidden'}
                    </button>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => {
                        setDirty(true)
                        setForm((p) => ({ ...p, sectionOrder: moveItem(p.sectionOrder, idx, -1) }))
                      }}
                      className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                      aria-label="Move section up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === form.sectionOrder.length - 1}
                      onClick={() => {
                        setDirty(true)
                        setForm((p) => ({ ...p, sectionOrder: moveItem(p.sectionOrder, idx, 1) }))
                      }}
                      className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                      aria-label="Move section down"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* TAB 1: Hero Section */}
      {activeTab === 'theme' && (
        <ThemeTab value={form.siteConfig.theme} onChange={(patch) => updateSite('theme', patch)} />
      )}

      {activeTab === 'header' && (
        <HeaderTab value={form.siteConfig.header} onChange={(patch) => updateSite('header', patch)} />
      )}

      {activeTab === 'checkout' && (
        <CheckoutTab value={form.siteConfig.checkout} onChange={(patch) => updateSite('checkout', patch)} />
      )}

      {activeTab === 'hero' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Hero Section</h2>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.heroSection.visible !== false}
                onChange={(e) => updateSection('heroSection', { visible: e.target.checked })}
              />
              Show Hero Section
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Hero Badge</label>
              <input
                type="text"
                value={form.heroSection.badge || ''}
                onChange={(e) => updateSection('heroSection', { badge: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">CTA Button Text *</label>
              <input
                type="text"
                required
                value={form.heroSection.ctaText || ''}
                onChange={(e) => updateSection('heroSection', { ctaText: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Hero Title *</label>
            <input
              type="text"
              required
              value={form.heroSection.title || ''}
              onChange={(e) => updateSection('heroSection', { title: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Hero Subtitle</label>
            <input
              type="text"
              value={form.heroSection.subtitle || ''}
              onChange={(e) => updateSection('heroSection', { subtitle: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Hero Description</label>
            <textarea
              rows={3}
              value={form.heroSection.description || ''}
              onChange={(e) => updateSection('heroSection', { description: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-600">Banner Image</label>
            <div className="flex flex-col sm:flex-row gap-3">
              <label className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer shrink-0">
                {uploadingKey === 'hero' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                <span>{uploadingKey === 'hero' ? 'Uploading...' : 'Upload Banner Image'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingKey === 'hero'}
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    handleImageUpload(file, 'hero', (url) =>
                      updateSection('heroSection', { bannerImage: url })
                    )
                    e.target.value = ''
                  }}
                  className="sr-only"
                />
              </label>
              <input
                type="text"
                value={form.heroSection.bannerImage || ''}
                onChange={(e) => updateSection('heroSection', { bannerImage: e.target.value })}
                placeholder="/uploads/... or https://..."
                className="input-field flex-1"
              />
            </div>
            {form.heroSection.bannerImage && (
              <div className="mt-2 w-48 h-28 rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
                <img
                  src={form.heroSection.bannerImage}
                  alt="Hero Banner Preview"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 p-4 space-y-4">
            <h3 className="text-sm font-bold text-slate-800">Layout &amp; buttons</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <SelectField
                label="Image position"
                value={form.heroSection.imagePosition || 'right'}
                onChange={(v) => updateSection('heroSection', { imagePosition: v })}
                options={[['right', 'Image on the right'], ['left', 'Image on the left']]}
              />
              <TextField
                label="Second button text (needs combo packages)"
                value={form.heroSection.secondaryCtaText}
                onChange={(v) => updateSection('heroSection', { secondaryCtaText: v })}
                placeholder="View Combo Offers"
                maxLength={80}
              />
            </div>
            <ToggleField
              label="Show second button"
              checked={form.heroSection.showSecondaryCta !== false}
              onChange={(v) => updateSection('heroSection', { showSecondaryCta: v })}
            />
          </div>

          <StyleEditor
            value={form.heroSection.style}
            onChange={(style) => updateSection('heroSection', { style })}
            withCards={false}
          />
        </div>
      )}

      {/* TAB 2: Product Section (reuses existing Product model) */}
      {activeTab === 'product' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Product Section</h2>
              <p className="text-xs text-slate-500">
                Directly linked to the existing Product model (pricing, sale price, and details).
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.productSection.visible !== false}
                onChange={(e) => updateSection('productSection', { visible: e.target.checked })}
              />
              Show Product Section
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Linked Storefront Product
              </label>
              <select
                value={form.productId || ''}
                onChange={(e) => {
                  const id = e.target.value
                  const selected = products.find((p) => p.id === id)
                  setDirty(true)
                  setForm((prev) => ({ ...prev, productId: id }))
                  if (selected) {
                    setProductForm((prev) => ({
                      ...(prev || { shortDescription: '', description: '' }),
                      name: selected.name,
                      price: selected.price,
                      discountPrice: selected.discountPrice ?? '',
                    }))
                  }
                }}
                className="input-field bg-white"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({currency} {p.discountPrice ?? p.price})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Section Eyebrow</label>
              <input
                type="text"
                value={form.productSection.eyebrow || ''}
                onChange={(e) => updateSection('productSection', { eyebrow: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Section Heading</label>
              <input
                type="text"
                value={form.productSection.title || ''}
                onChange={(e) => updateSection('productSection', { title: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Section Subtitle</label>
              <input
                type="text"
                value={form.productSection.subtitle || ''}
                onChange={(e) => updateSection('productSection', { subtitle: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          {productForm && (
            <div className="pt-4 border-t border-slate-100 space-y-4">
              <h3 className="text-xs font-bold uppercase text-slate-700">
                Linked Product Info &amp; Pricing
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={productForm.name}
                    onChange={(e) => {
                      setDirty(true)
                      setProductForm((p) => ({ ...p, name: e.target.value }))
                    }}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Regular Price ({currency}) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    step="0.01"
                    required
                    value={productForm.price}
                    onChange={(e) => {
                      setDirty(true)
                      setProductForm((p) => ({ ...p, price: e.target.value }))
                    }}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Sale Price ({currency})
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={productForm.discountPrice}
                    onChange={(e) => {
                      setDirty(true)
                      setProductForm((p) => ({ ...p, discountPrice: e.target.value }))
                    }}
                    placeholder="Optional sale price"
                    className="input-field"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Short Description</label>
                <input
                  type="text"
                  value={productForm.shortDescription}
                  onChange={(e) => {
                    setDirty(true)
                    setProductForm((p) => ({ ...p, shortDescription: e.target.value }))
                  }}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Full Description</label>
                <textarea
                  rows={4}
                  value={productForm.description}
                  onChange={(e) => {
                    setDirty(true)
                    setProductForm((p) => ({ ...p, description: e.target.value }))
                  }}
                  className="input-field"
                />
              </div>
            </div>
          )}

          <div className="rounded-xl border border-slate-200 p-4 space-y-4">
            <h3 className="text-sm font-bold text-slate-800">Other texts in this section</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <TextField label="Usage box title" value={form.productSection.usageTitle} onChange={(v) => updateSection('productSection', { usageTitle: v })} placeholder="How to Use Daily" maxLength={100} />
              <TextField label="Ingredients small label" value={form.productSection.ingredientsEyebrow} onChange={(v) => updateSection('productSection', { ingredientsEyebrow: v })} placeholder="Clean Botanical Formula" maxLength={100} />
              <TextField label="Ingredients title" value={form.productSection.ingredientsTitle} onChange={(v) => updateSection('productSection', { ingredientsTitle: v })} placeholder="Key Natural Ingredients" maxLength={200} />
            </div>
          </div>

          <StyleEditor
            value={form.productSection.style}
            onChange={(style) => updateSection('productSection', { style })}
            withCards={false}
          />
        </div>
      )}

      {/* TAB 3: Benefits */}
      {activeTab === 'benefits' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900">Benefits Section</h2>
            <div className="flex items-center gap-4">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.benefits.visible !== false}
                  onChange={(e) => updateSection('benefits', { visible: e.target.checked })}
                />
                Show Benefits
              </label>
              <button
                type="button"
                onClick={() =>
                  updateSectionItems('benefits', (items) => [
                    ...items,
                    { id: `benefit-${Date.now()}`, title: '', description: '', icon: 'zap' },
                  ])
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Benefit
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Section Title</label>
              <input
                type="text"
                value={form.benefits.title || ''}
                onChange={(e) => updateSection('benefits', { title: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Section Subtitle</label>
              <input
                type="text"
                value={form.benefits.subtitle || ''}
                onChange={(e) => updateSection('benefits', { subtitle: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div className="space-y-3 pt-2">
            {(form.benefits.items || []).map((item, idx) => (
              <div
                key={item.id || idx}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 p-3.5 rounded-xl border border-slate-200 bg-slate-50 items-center"
              >
                <select
                  value={item.icon || 'check'}
                  onChange={(e) =>
                    updateSectionItems('benefits', (arr) =>
                      arr.map((it, i) => (i === idx ? { ...it, icon: e.target.value } : it))
                    )
                  }
                  className="input-field bg-white sm:col-span-2"
                >
                  <option value="zap">Energy (Zap)</option>
                  <option value="shield">Immunity (Shield)</option>
                  <option value="heart">Heart</option>
                  <option value="moon">Sleep (Moon)</option>
                  <option value="check">Checkmark</option>
                </select>
                <input
                  type="text"
                  required
                  placeholder="Benefit title"
                  value={item.title}
                  onChange={(e) =>
                    updateSectionItems('benefits', (arr) =>
                      arr.map((it, i) => (i === idx ? { ...it, title: e.target.value } : it))
                    )
                  }
                  className="input-field bg-white sm:col-span-3"
                />
                <input
                  type="text"
                  required
                  placeholder="Benefit description"
                  value={item.description}
                  onChange={(e) =>
                    updateSectionItems('benefits', (arr) =>
                      arr.map((it, i) => (i === idx ? { ...it, description: e.target.value } : it))
                    )
                  }
                  className="input-field bg-white sm:col-span-5"
                />
                <div className="sm:col-span-2 flex items-center justify-end gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => updateSectionItems('benefits', (arr) => moveItem(arr, idx, -1))}
                    className="p-1.5 rounded bg-white border border-slate-200 disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === form.benefits.items.length - 1}
                    onClick={() => updateSectionItems('benefits', (arr) => moveItem(arr, idx, 1))}
                    className="p-1.5 rounded bg-white border border-slate-200 disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateSectionItems('benefits', (arr) => arr.filter((_, i) => i !== idx))
                    }
                    className="p-1.5 rounded text-rose-600 hover:bg-rose-100 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="sm:col-span-12">
                  <ImageField
                    label="Image (optional, replaces the icon)"
                    value={item.image}
                    onChange={(url) =>
                      updateSectionItems('benefits', (arr) =>
                        arr.map((it, i) => (i === idx ? { ...it, image: url } : it))
                      )
                    }
                    previewClass="w-16 h-16"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="max-w-xs">
            <SelectField
              label="Cards per row (desktop)"
              value={String(form.benefits.columns || '')}
              onChange={(v) => updateSection('benefits', { columns: v ? Number(v) : undefined })}
              options={[['', 'Default'], ['1', '1 per row'], ['2', '2 per row'], ['3', '3 per row'], ['4', '4 per row']]}
            />
          </div>

          <StyleEditor
            value={form.benefits.style}
            onChange={(style) => updateSection('benefits', { style })}
            withCards={true}
          />
        </div>
      )}

      {/* TAB 4: Features */}
      {activeTab === 'features' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900">Features Section</h2>
            <div className="flex items-center gap-4">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.features.visible !== false}
                  onChange={(e) => updateSection('features', { visible: e.target.checked })}
                />
                Show Features
              </label>
              <button
                type="button"
                onClick={() =>
                  updateSectionItems('features', (items) => [
                    ...items,
                    { id: `feature-${Date.now()}`, title: '', description: '', image: '' },
                  ])
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Feature
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Section Title</label>
              <input
                type="text"
                value={form.features.title || ''}
                onChange={(e) => updateSection('features', { title: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Section Subtitle</label>
              <input
                type="text"
                value={form.features.subtitle || ''}
                onChange={(e) => updateSection('features', { subtitle: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div className="space-y-4 pt-2">
            {(form.features.items || []).map((feat, idx) => (
              <div key={feat.id || idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-500 uppercase">Feature #{idx + 1}</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => updateSectionItems('features', (arr) => moveItem(arr, idx, -1))}
                      className="p-1.5 rounded bg-white border border-slate-200 disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === form.features.items.length - 1}
                      onClick={() => updateSectionItems('features', (arr) => moveItem(arr, idx, 1))}
                      className="p-1.5 rounded bg-white border border-slate-200 disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateSectionItems('features', (arr) => arr.filter((_, i) => i !== idx))
                      }
                      className="p-1.5 rounded text-rose-600 hover:bg-rose-100 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Feature title"
                    value={feat.title}
                    onChange={(e) =>
                      updateSectionItems('features', (arr) =>
                        arr.map((it, i) => (i === idx ? { ...it, title: e.target.value } : it))
                      )
                    }
                    className="input-field bg-white"
                  />
                  <div className="flex gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 text-white text-xs font-semibold cursor-pointer shrink-0">
                      {uploadingKey === `feat-${idx}` ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0]
                          handleImageUpload(file, `feat-${idx}`, (url) =>
                            updateSectionItems('features', (arr) =>
                              arr.map((it, i) => (i === idx ? { ...it, image: url } : it))
                            )
                          )
                          e.target.value = ''
                        }}
                        className="sr-only"
                      />
                    </label>
                    <input
                      type="text"
                      placeholder="Image URL or /uploads/..."
                      value={feat.image || ''}
                      onChange={(e) =>
                        updateSectionItems('features', (arr) =>
                          arr.map((it, i) => (i === idx ? { ...it, image: e.target.value } : it))
                        )
                      }
                      className="input-field bg-white flex-1"
                    />
                  </div>
                </div>

                <textarea
                  rows={2}
                  required
                  placeholder="Feature description"
                  value={feat.description}
                  onChange={(e) =>
                    updateSectionItems('features', (arr) =>
                      arr.map((it, i) => (i === idx ? { ...it, description: e.target.value } : it))
                    )
                  }
                  className="input-field bg-white"
                />
              </div>
            ))}
          </div>

          <div className="max-w-xs">
            <SelectField
              label="Cards per row (desktop)"
              value={String(form.features.columns || '')}
              onChange={(v) => updateSection('features', { columns: v ? Number(v) : undefined })}
              options={[['', 'Default'], ['1', '1 per row'], ['2', '2 per row'], ['3', '3 per row'], ['4', '4 per row']]}
            />
          </div>

          <StyleEditor
            value={form.features.style}
            onChange={(style) => updateSection('features', { style })}
            withCards={true}
          />
        </div>
      )}

      {/* TAB 5: Offer Section */}
      {activeTab === 'offer' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Offer Section</h2>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.offerSection.visible !== false}
                onChange={(e) => updateSection('offerSection', { visible: e.target.checked })}
              />
              Show Offer Section
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Offer Badge</label>
              <input
                type="text"
                value={form.offerSection.badge || ''}
                onChange={(e) => updateSection('offerSection', { badge: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Discount Highlight Text</label>
              <input
                type="text"
                value={form.offerSection.discountText || ''}
                onChange={(e) => updateSection('offerSection', { discountText: e.target.value })}
                placeholder="e.g. Save up to 25% Today"
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Offer Title</label>
            <input
              type="text"
              value={form.offerSection.title || ''}
              onChange={(e) => updateSection('offerSection', { title: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Offer Description</label>
            <textarea
              rows={3}
              value={form.offerSection.description || ''}
              onChange={(e) => updateSection('offerSection', { description: e.target.value })}
              className="input-field"
            />
          </div>

          <ImageField
            label="Offer image (shown above the title, optional)"
            value={form.offerSection.image}
            onChange={(url) => updateSection('offerSection', { image: url })}
            previewClass="w-48 h-28"
          />

          <StyleEditor
            value={form.offerSection.style}
            onChange={(style) => updateSection('offerSection', { style })}
            withCards={false}
          />
        </div>
      )}

      {/* TAB 6: Customer Reviews */}
      {activeTab === 'reviews' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900">Customer Reviews</h2>
            <div className="flex items-center gap-4">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.reviewsSection.visible !== false}
                  onChange={(e) => updateSection('reviewsSection', { visible: e.target.checked })}
                />
                Show Reviews Section
              </label>
              <button
                type="button"
                onClick={() =>
                  updateSectionItems('reviewsSection', (items) => [
                    ...items,
                    {
                      id: `review-${Date.now()}`,
                      name: '',
                      location: '',
                      rating: 5,
                      comment: '',
                      verified: true,
                      visible: true,
                    },
                  ])
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Review
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Section Title</label>
              <input
                type="text"
                value={form.reviewsSection.title || ''}
                onChange={(e) => updateSection('reviewsSection', { title: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Section Subtitle</label>
              <input
                type="text"
                value={form.reviewsSection.subtitle || ''}
                onChange={(e) => updateSection('reviewsSection', { subtitle: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div className="space-y-3 pt-2">
            {(form.reviewsSection.items || []).map((rev, idx) => (
              <div key={rev.id || idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                  <input
                    type="text"
                    required
                    placeholder="Customer name"
                    value={rev.name}
                    onChange={(e) =>
                      updateSectionItems('reviewsSection', (arr) =>
                        arr.map((it, i) => (i === idx ? { ...it, name: e.target.value } : it))
                      )
                    }
                    className="input-field bg-white sm:col-span-3"
                  />
                  <input
                    type="text"
                    placeholder="Location (e.g. Dhaka)"
                    value={rev.location || ''}
                    onChange={(e) =>
                      updateSectionItems('reviewsSection', (arr) =>
                        arr.map((it, i) => (i === idx ? { ...it, location: e.target.value } : it))
                      )
                    }
                    className="input-field bg-white sm:col-span-3"
                  />
                  <select
                    value={rev.rating || 5}
                    onChange={(e) =>
                      updateSectionItems('reviewsSection', (arr) =>
                        arr.map((it, i) =>
                          i === idx ? { ...it, rating: Number(e.target.value) } : it
                        )
                      )
                    }
                    className="input-field bg-white sm:col-span-2"
                  >
                    {[5, 4, 3, 2, 1].map((r) => (
                      <option key={r} value={r}>
                        {r} Star{r > 1 ? 's' : ''}
                      </option>
                    ))}
                  </select>
                  <div className="sm:col-span-4 flex items-center justify-end gap-2">
                    <label className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rev.visible !== false}
                        onChange={(e) =>
                          updateSectionItems('reviewsSection', (arr) =>
                            arr.map((it, i) =>
                              i === idx ? { ...it, visible: e.target.checked } : it
                            )
                          )
                        }
                      />
                      Visible
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        updateSectionItems('reviewsSection', (arr) => arr.filter((_, i) => i !== idx))
                      }
                      className="p-1.5 rounded text-rose-600 hover:bg-rose-100 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <textarea
                  rows={2}
                  required
                  placeholder="Review comment"
                  value={rev.comment}
                  onChange={(e) =>
                    updateSectionItems('reviewsSection', (arr) =>
                      arr.map((it, i) => (i === idx ? { ...it, comment: e.target.value } : it))
                    )
                  }
                  className="input-field bg-white"
                />
                <ImageField
                  label="Customer photo (optional)"
                  value={rev.avatar}
                  onChange={(url) =>
                    updateSectionItems('reviewsSection', (arr) =>
                      arr.map((it, i) => (i === idx ? { ...it, avatar: url } : it))
                    )
                  }
                  previewClass="w-14 h-14"
                />
              </div>
            ))}
          </div>

          <div className="max-w-xs">
            <SelectField
              label="Cards per row (desktop)"
              value={String(form.reviewsSection.columns || '')}
              onChange={(v) => updateSection('reviewsSection', { columns: v ? Number(v) : undefined })}
              options={[['', 'Default'], ['1', '1 per row'], ['2', '2 per row'], ['3', '3 per row'], ['4', '4 per row']]}
            />
          </div>

          <StyleEditor
            value={form.reviewsSection.style}
            onChange={(style) => updateSection('reviewsSection', { style })}
            withCards={true}
          />
        </div>
      )}

      {/* TAB 7: FAQ */}
      {activeTab === 'faq' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900">FAQ Section</h2>
            <div className="flex items-center gap-4">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.faqSection.visible !== false}
                  onChange={(e) => updateSection('faqSection', { visible: e.target.checked })}
                />
                Show FAQ Section
              </label>
              <button
                type="button"
                onClick={() =>
                  updateSectionItems('faqSection', (items) => [
                    ...items,
                    { id: `faq-${Date.now()}`, question: '', answer: '' },
                  ])
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add FAQ
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Section Title</label>
              <input
                type="text"
                value={form.faqSection.title || ''}
                onChange={(e) => updateSection('faqSection', { title: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Section Subtitle</label>
              <input
                type="text"
                value={form.faqSection.subtitle || ''}
                onChange={(e) => updateSection('faqSection', { subtitle: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div className="space-y-3 pt-2">
            {(form.faqSection.items || []).map((faq, idx) => (
              <div key={faq.id || idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Question"
                    value={faq.question}
                    onChange={(e) =>
                      updateSectionItems('faqSection', (arr) =>
                        arr.map((it, i) => (i === idx ? { ...it, question: e.target.value } : it))
                      )
                    }
                    className="input-field bg-white flex-1"
                  />
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => updateSectionItems('faqSection', (arr) => moveItem(arr, idx, -1))}
                    className="p-1.5 rounded bg-white border border-slate-200 disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === form.faqSection.items.length - 1}
                    onClick={() => updateSectionItems('faqSection', (arr) => moveItem(arr, idx, 1))}
                    className="p-1.5 rounded bg-white border border-slate-200 disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateSectionItems('faqSection', (arr) => arr.filter((_, i) => i !== idx))
                    }
                    className="p-1.5 rounded text-rose-600 hover:bg-rose-100 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  required
                  placeholder="Answer"
                  value={faq.answer}
                  onChange={(e) =>
                    updateSectionItems('faqSection', (arr) =>
                      arr.map((it, i) => (i === idx ? { ...it, answer: e.target.value } : it))
                    )
                  }
                  className="input-field bg-white"
                />
              </div>
            ))}
          </div>

          <StyleEditor
            value={form.faqSection.style}
            onChange={(style) => updateSection('faqSection', { style })}
            withCards={true}
          />
        </div>
      )}

      {/* TAB 8: Footer */}
      {activeTab === 'footer' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Footer Section</h2>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.footerSection.visible !== false}
                onChange={(e) => updateSection('footerSection', { visible: e.target.checked })}
              />
              Show Footer
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Footer Description</label>
            <textarea
              rows={2}
              value={form.footerSection.description || ''}
              onChange={(e) => updateSection('footerSection', { description: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Trust Badge Text</label>
              <input
                type="text"
                value={form.footerSection.badgeText || ''}
                onChange={(e) => updateSection('footerSection', { badgeText: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Support Phone</label>
              <input
                type="text"
                value={form.footerSection.phone || ''}
                onChange={(e) => updateSection('footerSection', { phone: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Support Email</label>
              <input
                type="email"
                value={form.footerSection.email || ''}
                onChange={(e) => updateSection('footerSection', { email: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Store Address</label>
              <input
                type="text"
                value={form.footerSection.address || ''}
                onChange={(e) => updateSection('footerSection', { address: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Copyright Text</label>
            <input
              type="text"
              value={form.footerSection.copyrightText || ''}
              onChange={(e) => updateSection('footerSection', { copyrightText: e.target.value })}
              className="input-field"
            />
          </div>

          <FooterExtras
            value={form.footerSection}
            onChange={(patch) => updateSection('footerSection', patch)}
          />
        </div>
      )}

      {activeTab === 'custom' && (
        <CustomBlocksTab
          blocks={customBlocks}
          engineSections={engineSections}
          sectionOrder={form.sectionOrder}
          onAdd={addCustomBlock}
          onUpdate={updateCustomBlock}
          onDelete={deleteCustomBlock}
          onMove={moveCustomBlock}
          onUpdateEngineSection={updateEngineSection}
          onDeleteEngineSection={deleteEngineSection}
        />
      )}

      {activeTab === 'revisions' && (
        <RevisionsTab
          refreshKey={historyRefresh}
          dirty={dirty}
          previewingId={revisionPreview?.id}
          onPreview={(id, snapshot) => {
            setRevisionPreview({ id, snapshot })
            setPreviewOpen(true)
          }}
          onRestore={handleRestoreRevision}
        />
      )}

      {activeTab === 'ai-builder' && (
        <AIBuilderTab
          products={products}
          currentForm={form}
          aiConfig={aiConfig}
          onOpenAISettings={() => setActiveTab('ai-settings')}
          onPublished={(data) => {
            if (data) hydrateFromResponse(data)
            setSavedMsg('AI draft published to the live storefront.')
            setHistoryRefresh((k) => k + 1)
          }}
          onApplyDraft={(draft) => {
            setForm((prev) => ({
              ...prev,
              ...draft,
              siteConfig: {
                ...(prev?.siteConfig || {}),
                ...(draft?.siteConfig || {}),
              },
            }))
            setDirty(true)
            setSavedMsg('AI draft loaded into editor. Click "Save Changes" to publish it to the live storefront.')
          }}
        />
      )}

      {activeTab === 'ai-settings' && (
        <AISettingsTab onConfigChange={(cfg) => setAiConfig(cfg)} />
      )}
      </div>

      {previewOpen && previewData && activeTab !== 'ai-builder' && (
        <LivePreview
          data={previewData}
          scrollTo={PREVIEW_SCROLL[activeTab] || null}
          onClose={() => setPreviewOpen(false)}
        />
      )}
      </div>
    </form>
  )
}
