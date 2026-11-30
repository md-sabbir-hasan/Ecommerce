// src/components/admin/landing/AIBuilderTab.jsx — Gemini AI Landing Page Builder workspace
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  EyeOff,
  History,
  ImagePlus,
  Layers,
  Loader2,
  RefreshCw,
  Rocket,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react'
import {
  editAILandingPage,
  generateAILandingPage,
  getAIHistory,
  publishAIDraft,
  regenerateAISection,
  restoreAIHistoryItem,
  saveAIDraft,
} from '../../../api/aiLandingPageApi'
import { uploadSingleImage } from '../../../api/adminApi'
import { getErrorMessage } from '../../../utils/formatters'
import LivePreview from './LivePreview'
import { SelectField, TextField } from './fields'
import { getSectionMeta } from '../../landing/sectionRegistry'

const DESIGN_STYLES = [
  ['Modern & Clean Conversion', 'Modern & Clean Conversion'],
  ['Natural Herbal & Organic', 'Natural Herbal & Organic'],
  ['Luxury & Premium', 'Luxury & Premium'],
  ['Bold High-Urgency Offer', 'Bold High-Urgency Offer'],
  ['Minimalist Editorial', 'Minimalist Editorial'],
]

const LANGUAGES = [
  ['English', 'English'],
  ['Bengali', 'Bengali'],
  ['Bilingual (English + Bengali)', 'Bilingual (English + Bengali)'],
]

const REGEN_SECTIONS = [
  { key: 'hero', label: 'Regenerate Hero' },
  { key: 'benefits', label: 'Regenerate Benefits' },
  { key: 'features', label: 'Regenerate Features' },
  { key: 'offer', label: 'Regenerate Offer' },
  { key: 'faq', label: 'Regenerate FAQ' },
  { key: 'reviews', label: 'Regenerate Reviews' },
  { key: 'custom', label: 'Regenerate Custom Section' },
  { key: 'theme', label: 'Regenerate Theme' },
]

const SECTION_LABELS = {
  hero: 'Hero Section',
  benefits: 'Benefits',
  features: 'Features',
  product: 'Product Showcase',
  offer: 'Offer / Packages',
  reviews: 'Customer Reviews',
  faq: 'FAQ',
}

function moveItem(arr, index, dir) {
  const target = index + dir
  if (target < 0 || target >= arr.length) return arr
  const next = [...arr]
  const [item] = next.splice(index, 1)
  next.splice(target, 0, item)
  return next
}

export default function AIBuilderTab({
  products = [],
  currentForm,
  aiConfig,
  onApplyDraft,
  onPublished,
  onOpenAISettings,
}) {
  const [mode, setMode] = useState('generate') // 'generate' | 'edit' | 'regenerate' | 'history'

  // Only accept a saved productId if it is still in the (active-only) dropdown list; otherwise the
  // <select> visually shows the first option while state keeps a stale/inactive ID.
  const [productId, setProductId] = useState(() => {
    const saved = currentForm?.productId
    return saved && products.some((p) => p.id === saved) ? saved : products[0]?.id || ''
  })

  useEffect(() => {
    if (!products.length) {
      if (productId) setProductId('')
      return
    }
    if (!products.some((p) => p.id === productId)) setProductId(products[0].id)
  }, [products, productId])
  const [productNotes, setProductNotes] = useState('')
  const [targetAudience, setTargetAudience] = useState('')
  const [language, setLanguage] = useState('English')
  const [designStyle, setDesignStyle] = useState('Modern & Clean Conversion')
  const [colorPref, setColorPref] = useState('#047857')
  const [customPrompt, setCustomPrompt] = useState('')

  // AI Edit & Section Regen state
  const [editInstruction, setEditInstruction] = useState('')
  const [regenInstruction, setRegenInstruction] = useState('')
  const [regenBusyKey, setRegenBusyKey] = useState(null)

  const [productImages, setProductImages] = useState([])
  const [referenceImage, setReferenceImage] = useState('')
  const [additionalImages, setAdditionalImages] = useState([])
  const [uploadingSlot, setUploadingSlot] = useState(null)

  const [generating, setGenerating] = useState(false)
  const [savingDraft, setSavingDraft] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [progressStage, setProgressStage] = useState('')
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(null)

  // Local AI draft — never auto-published to live page
  const [draft, setDraft] = useState(() => currentForm?.siteConfig?.draft || null)
  const [selectedSectionKey, setSelectedSectionKey] = useState('hero')
  const [previewScrollTo, setPreviewScrollTo] = useState(null)

  // AI Generation History
  const [historyItems, setHistoryItems] = useState([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [restoringId, setRestoringId] = useState(null)

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === productId) || null,
    [products, productId]
  )

  const activePreviewData = draft || currentForm
  const activeOrder = Array.isArray(activePreviewData?.sectionOrder)
    ? activePreviewData.sectionOrder
    : ['hero', 'benefits', 'features', 'product', 'offer', 'reviews', 'faq']

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true)
    try {
      const res = await getAIHistory(25)
      setHistoryItems(res.data?.data || [])
    } catch {
      // Non-blocking if history fails
    } finally {
      setHistoryLoading(false)
    }
  }, [])

  useEffect(() => {
    if (mode === 'history') loadHistory()
  }, [mode, loadHistory])

  async function handleUpload(file, slot) {
    if (!file) return
    setUploadingSlot(slot)
    setError(null)
    try {
      const res = await uploadSingleImage(file)
      const url = res.data?.data?.url
      if (!url) throw new Error('No image URL returned')
      if (slot === 'reference') {
        setReferenceImage(url)
      } else if (slot === 'product') {
        setProductImages((prev) => [...prev.slice(0, 3), url])
      } else if (slot === 'additional') {
        setAdditionalImages((prev) => [...prev.slice(0, 3), url])
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Image upload failed'))
    } finally {
      setUploadingSlot(null)
    }
  }

  async function handleGenerate() {
    if (generating) return
    if (draft && !window.confirm('Replace your current unsaved AI draft with a newly generated page?')) {
      return
    }

    setGenerating(true)
    setError(null)
    setNotice(null)
    setProgressStage(
      referenceImage
        ? 'Analyzing reference screenshot and product details...'
        : 'Preparing product context and generating landing page...'
    )

    try {
      const promptParts = [
        customPrompt.trim(),
        targetAudience.trim() ? `Target audience: ${targetAudience.trim()}.` : '',
        productNotes.trim() ? `Additional product details: ${productNotes.trim()}.` : '',
        colorPref ? `Primary color preference: ${colorPref}.` : '',
      ].filter(Boolean)

      const allImages = [...productImages, ...additionalImages]
        .slice(0, 4)
        .map((url) => ({ url }))

      const payload = {
        ...(productId ? { productId } : {}),
        prompt: promptParts.join('\n'),
        language,
        tone: designStyle,
        ...(referenceImage ? { referenceImage: { url: referenceImage } } : {}),
        ...(allImages.length > 0 ? { productImages: allImages } : {}),
        save: false,
      }

      const timer = setTimeout(() => {
        setProgressStage('Composing sections, copy, and visual theme with Gemini...')
      }, 2500)

      const res = await generateAILandingPage(payload)
      clearTimeout(timer)

      const generatedDraft = res.data?.data?.draft
      if (!generatedDraft) throw new Error('AI did not return a valid landing page draft.')

      setDraft({
        ...currentForm,
        ...generatedDraft,
        siteConfig: {
          ...(currentForm?.siteConfig || {}),
          ...(generatedDraft.siteConfig || {}),
        },
      })
      setSelectedSectionKey(generatedDraft.sectionOrder?.[0] || 'hero')
      setNotice('AI draft generated! Review it in Live Preview, edit with AI or manually, then Save Draft or Publish.')
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to generate landing page with Gemini'))
    } finally {
      setGenerating(false)
      setProgressStage('')
    }
  }

  async function handleAIEdit() {
    if (generating || !editInstruction.trim()) return
    setGenerating(true)
    setError(null)
    setNotice(null)
    setProgressStage('Applying AI edits while preserving unrelated sections...')

    try {
      const res = await editAILandingPage({
        instruction: editInstruction.trim(),
        ...(productId ? { productId } : {}),
        ...(referenceImage ? { referenceImage: { url: referenceImage } } : {}),
        currentDraft: activePreviewData,
        save: false,
      })
      const editedDraft = res.data?.data?.draft
      if (!editedDraft) throw new Error('AI did not return an updated draft.')

      setDraft({
        ...activePreviewData,
        ...editedDraft,
        siteConfig: {
          ...(activePreviewData?.siteConfig || {}),
          ...(editedDraft.siteConfig || {}),
        },
      })
      setEditInstruction('')
      setNotice('AI edits applied to your draft! Review Live Preview before saving or publishing.')
    } catch (err) {
      setError(getErrorMessage(err, 'AI edit failed'))
    } finally {
      setGenerating(false)
      setProgressStage('')
    }
  }

  async function handleRegenerateSection(sectionKey) {
    if (regenBusyKey) return
    setRegenBusyKey(sectionKey)
    setError(null)
    setNotice(null)

    try {
      const res = await regenerateAISection({
        section: sectionKey,
        instruction: regenInstruction.trim(),
        tone: designStyle,
        ...(productId ? { productId } : {}),
        currentDraft: activePreviewData,
        save: false,
      })
      const patch = res.data?.data?.draft
      if (!patch) throw new Error('AI did not return a regenerated section.')

      setDraft((prev) => {
        const base = prev || currentForm || {}
        return {
          ...base,
          ...patch,
          siteConfig: {
            ...(base.siteConfig || {}),
            ...(patch.siteConfig || {}),
          },
        }
      })
      setNotice(`Section "${sectionKey}" regenerated in your draft.`)
    } catch (err) {
      setError(getErrorMessage(err, `Failed to regenerate ${sectionKey}`))
    } finally {
      setRegenBusyKey(null)
    }
  }

  async function handleSaveServerDraft() {
    if (!draft || savingDraft) return
    setSavingDraft(true)
    setError(null)
    setNotice(null)
    try {
      await saveAIDraft(draft)
      setNotice('Draft saved to server! Live storefront is unchanged until you publish.')
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to save draft'))
    } finally {
      setSavingDraft(false)
    }
  }

  async function handlePublishLive() {
    const target = draft || currentForm
    if (!target || publishing) return
    if (!window.confirm('Publish this landing page to the live storefront? A revision snapshot of the current live page will be saved first.')) {
      return
    }
    setPublishing(true)
    setError(null)
    setNotice(null)
    try {
      const res = await publishAIDraft(target)
      setDraft(null)
      setNotice('Published to live storefront! Previous live version saved to Revision History.')
      onPublished?.(res.data?.data)
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to publish landing page'))
    } finally {
      setPublishing(false)
    }
  }

  async function handleRestoreHistory(id) {
    if (restoringId) return
    if (draft && !window.confirm('Replace your current unsaved AI draft with this historical snapshot?')) {
      return
    }
    setRestoringId(id)
    setError(null)
    setNotice(null)
    try {
      const res = await restoreAIHistoryItem(id)
      const restored = res.data?.data?.draft
      if (restored) {
        setDraft(restored)
        setNotice('Snapshot restored as draft! Review it in Live Preview before publishing.')
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to restore AI snapshot'))
    } finally {
      setRestoringId(null)
    }
  }

  function updateDraftOrder(index, dir) {
    if (!draft) return
    setDraft((prev) => ({
      ...prev,
      sectionOrder: moveItem(prev.sectionOrder || activeOrder, index, dir),
    }))
  }

  function toggleDraftVisibility(key) {
    if (!draft) return
    if (key.startsWith('sec-')) {
      setDraft((prev) => ({
        ...prev,
        siteConfig: {
          ...prev.siteConfig,
          sections: (prev.siteConfig?.sections || []).map((s) =>
            s.id === key ? { ...s, visible: s.visible === false } : s
          ),
        },
      }))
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
    const field = fieldMap[key]
    if (!field || !draft[field]) return
    setDraft((prev) => ({
      ...prev,
      [field]: { ...prev[field], visible: prev[field].visible === false },
    }))
  }

  function getSectionInfo(key) {
    const src = activePreviewData || {}
    if (key.startsWith('sec-')) {
      const sec = (src.siteConfig?.sections || []).find((s) => s.id === key)
      const meta = getSectionMeta(sec?.type)
      return {
        label: meta?.label || sec?.type || key,
        visible: sec?.visible !== false,
        title: sec?.content?.title || '',
        subtitle: sec?.content?.subtitle || '',
      }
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
    const sec = src[fieldMap[key]] || {}
    return {
      label: SECTION_LABELS[key] || key,
      visible: sec.visible !== false,
      title: sec.title || '',
      subtitle: sec.subtitle || sec.description || '',
    }
  }

  function handleLoadIntoManualEditor() {
    if (!draft) return
    if (
      !window.confirm(
        'Load this AI-generated draft into the Manual Editor? Your live storefront will not change until you click "Save Changes".'
      )
    ) {
      return
    }
    onApplyDraft?.(draft)
    setNotice('AI draft loaded into Manual Editor as unsaved changes.')
  }

  const aiReady = Boolean(aiConfig?.hasApiKey && aiConfig?.isEnabled)
  const selectedInfo = getSectionInfo(selectedSectionKey)

  return (
    <div className="space-y-4">
      {!aiReady && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm text-amber-900">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
            <span>
              Gemini AI is not enabled yet. Configure your Gemini API key and enable AI in <strong>AI Settings</strong>.
            </span>
          </div>
          {onOpenAISettings && (
            <button
              type="button"
              onClick={onOpenAISettings}
              className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
            >
              Open AI Settings
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT PANEL */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-5 space-y-5">
          {/* Mode Tabs */}
          <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-slate-100 text-xs font-semibold">
            {[
              { id: 'generate', label: 'Generate', Icon: Sparkles },
              { id: 'edit', label: 'AI Edit', Icon: Wand2 },
              { id: 'regenerate', label: 'Sections', Icon: RefreshCw },
              { id: 'history', label: 'History', Icon: History },
            ].map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setMode(id)}
                className={`flex items-center justify-center gap-1 py-2 px-2 rounded-lg cursor-pointer transition-colors ${
                  mode === id ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            ))}
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800 flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800 flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{notice}</span>
            </div>
          )}

          {mode === 'generate' && (
            <div className="space-y-4">
              <div className="space-y-3">
                <SelectField
                  label="Target Product"
                  value={productId}
                  onChange={(v) => setProductId(v)}
                  options={
                    products.length
                      ? products.map((p) => [p.id, p.name])
                      : [['', 'No products available']]
                  }
                />
                {selectedProduct && (
                  <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs space-y-1">
                    <p className="font-bold text-slate-900">{selectedProduct.name}</p>
                    {selectedProduct.shortDescription && (
                      <p className="text-slate-600 line-clamp-2">{selectedProduct.shortDescription}</p>
                    )}
                  </div>
                )}
                <TextField
                  label="Extra Product Highlights / Description Notes (optional)"
                  value={productNotes}
                  onChange={setProductNotes}
                  textarea
                  rows={2}
                  placeholder="Key benefits, ingredients, bundle pricing notes..."
                  maxLength={600}
                />
              </div>

              {/* Image Uploads */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Images</p>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold text-slate-700">Product Images ({productImages.length}/4)</span>
                    <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">
                      {uploadingSlot === 'product' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploadingSlot === 'product' || productImages.length >= 4}
                        onChange={(e) => handleUpload(e.target.files?.[0], 'product')}
                      />
                    </label>
                  </div>
                  {productImages.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {productImages.map((url, idx) => (
                        <div key={idx} className="relative w-14 h-14 rounded-lg overflow-hidden border border-slate-200">
                          <img src={url} alt="" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => setProductImages((prev) => prev.filter((_, i) => i !== idx))}
                            className="absolute top-0.5 right-0.5 p-0.5 rounded bg-black/60 text-white cursor-pointer"
                            aria-label="Remove product image"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold text-slate-700">Reference Website Screenshot (optional)</span>
                    <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">
                      {uploadingSlot === 'reference' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploadingSlot === 'reference'}
                        onChange={(e) => handleUpload(e.target.files?.[0], 'reference')}
                      />
                    </label>
                  </div>
                  {referenceImage && (
                    <div className="relative w-full h-24 rounded-lg overflow-hidden border border-slate-200 bg-slate-50">
                      <img src={referenceImage} alt="Reference screenshot" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setReferenceImage('')}
                        className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded bg-black/70 text-white text-[10px] font-semibold cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold text-slate-700">Additional Images ({additionalImages.length}/4)</span>
                    <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">
                      {uploadingSlot === 'additional' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploadingSlot === 'additional' || additionalImages.length >= 4}
                        onChange={(e) => handleUpload(e.target.files?.[0], 'additional')}
                      />
                    </label>
                  </div>
                  {additionalImages.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {additionalImages.map((url, idx) => (
                        <div key={idx} className="relative w-14 h-14 rounded-lg overflow-hidden border border-slate-200">
                          <img src={url} alt="" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => setAdditionalImages((prev) => prev.filter((_, i) => i !== idx))}
                            className="absolute top-0.5 right-0.5 p-0.5 rounded bg-black/60 text-white cursor-pointer"
                            aria-label="Remove additional image"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-slate-100">
                <TextField
                  label="Target Audience"
                  value={targetAudience}
                  onChange={setTargetAudience}
                  placeholder="e.g. Health-conscious adults in Bangladesh aged 25-50"
                  maxLength={200}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <SelectField label="Language" value={language} onChange={setLanguage} options={LANGUAGES} />
                  <SelectField label="Design Style" value={designStyle} onChange={setDesignStyle} options={DESIGN_STYLES} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Color Preference</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={colorPref}
                      onChange={(e) => setColorPref(e.target.value)}
                      className="w-9 h-9 rounded-lg border border-slate-300 cursor-pointer p-0.5"
                    />
                    <input
                      type="text"
                      value={colorPref}
                      onChange={(e) => setColorPref(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
                      placeholder="#047857"
                    />
                  </div>
                </div>
                <TextField
                  label="Custom Prompt"
                  value={customPrompt}
                  onChange={setCustomPrompt}
                  textarea
                  rows={4}
                  placeholder="Describe the layout, tone, offer focus, and customer objections to address..."
                  maxLength={1500}
                />
              </div>

              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  disabled={generating || !aiReady}
                  onClick={handleGenerate}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  {generating ? 'Generating Landing Page...' : 'Generate Landing Page'}
                </button>
                {generating && progressStage && (
                  <p className="text-xs text-emerald-700 font-medium text-center">{progressStage}</p>
                )}
              </div>
            </div>
          )}

          {mode === 'edit' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">AI Prompt-Based Page Editing</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Describe what you want to change. Gemini preserves unrelated sections and only updates the requested content or style.
                </p>
              </div>
              <TextField
                label="Modification Instruction"
                value={editInstruction}
                onChange={setEditInstruction}
                textarea
                rows={5}
                placeholder="e.g. Change the entire theme to black and gold, make the hero more premium, and rewrite all FAQ content in Bengali."
                maxLength={2000}
              />
              <div className="flex flex-wrap gap-1.5">
                {[
                  'Make the hero section more premium',
                  'Change theme to black and gold',
                  'Rewrite all FAQ content in Bengali',
                  'Make the CTA more attractive',
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => setEditInstruction(suggestion)}
                    className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-emerald-50 text-[11px] font-medium text-slate-700 hover:text-emerald-800 cursor-pointer"
                  >
                    + {suggestion}
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={generating || !aiReady || editInstruction.trim().length < 3}
                onClick={handleAIEdit}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-sm cursor-pointer disabled:opacity-50"
              >
                {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
                {generating ? 'Applying AI Edit...' : 'Apply AI Edit to Draft'}
              </button>
              {generating && progressStage && (
                <p className="text-xs text-emerald-700 font-medium text-center">{progressStage}</p>
              )}
            </div>
          )}

          {mode === 'regenerate' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Regenerate Individual Section</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Regenerate one section without changing the rest of the page.
                </p>
              </div>
              <TextField
                label="Optional Direction for Regeneration"
                value={regenInstruction}
                onChange={setRegenInstruction}
                textarea
                rows={2}
                placeholder="e.g. Focus on fast delivery and natural ingredients..."
                maxLength={1000}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {REGEN_SECTIONS.map(({ key, label }) => {
                  const busy = regenBusyKey === key
                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={Boolean(regenBusyKey) || !aiReady}
                      onClick={() => handleRegenerateSection(key)}
                      className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-300 text-xs font-semibold text-slate-800 cursor-pointer disabled:opacity-50"
                    >
                      <span>{label}</span>
                      {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-700" /> : <RefreshCw className="h-3.5 w-3.5 text-emerald-700" />}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {mode === 'history' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">AI Generation History</h3>
                <button
                  type="button"
                  onClick={loadHistory}
                  className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                >
                  Refresh
                </button>
              </div>
              {historyLoading && (
                <div className="flex items-center gap-2 text-xs text-slate-500 py-4">
                  <Loader2 className="h-4 w-4 animate-spin" /> Loading AI history...
                </div>
              )}
              {!historyLoading && historyItems.length === 0 && (
                <p className="text-xs text-slate-500 py-4">No AI generation history yet.</p>
              )}
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {historyItems.map((item) => (
                  <div key={item.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold uppercase text-[10px] px-2 py-0.5 rounded bg-slate-200 text-slate-800">
                        {item.generationType}{item.sectionKey ? `: ${item.sectionKey}` : ''}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          item.status === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    {item.prompt && <p className="text-slate-700 line-clamp-2">{item.prompt}</p>}
                    {item.errorDetails && <p className="text-rose-600 text-[11px]">{item.errorDetails}</p>}
                    <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500">
                      <span>
                        {item.model} · {new Date(item.createdAt).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' })}
                      </span>
                      {item.status === 'success' && (
                        <button
                          type="button"
                          disabled={restoringId === item.id}
                          onClick={() => handleRestoreHistory(item.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer disabled:opacity-50"
                        >
                          {restoringId === item.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <RotateCcw className="h-3 w-3" />}
                          Restore Draft
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT PANEL: Draft Controls + LivePreview + Section List + Details */}
        <div className="lg:col-span-7 space-y-5">
          {draft ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-emerald-950">AI Draft Active (Live Storefront Unchanged)</p>
                <p className="text-xs text-emerald-800">
                  Save as Draft, load into the Manual Editor, or Publish Live when ready.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Discard this AI-generated draft?')) setDraft(null)
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Discard
                </button>
                <button
                  type="button"
                  disabled={savingDraft}
                  onClick={handleSaveServerDraft}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-300 bg-white hover:bg-emerald-100 text-emerald-900 text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {savingDraft ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                  Save Draft
                </button>
                <button
                  type="button"
                  onClick={handleLoadIntoManualEditor}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold cursor-pointer"
                >
                  Edit Manually
                </button>
                <button
                  type="button"
                  disabled={publishing}
                  onClick={handlePublishLive}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {publishing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Rocket className="h-3.5 w-3.5" />}
                  Publish Live
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs text-slate-600">
              Previewing your current live page. Use <strong>Generate</strong>, <strong>AI Edit</strong>, or{' '}
              <strong>Sections</strong> on the left to create a draft.
            </div>
          )}

          <LivePreview data={activePreviewData} scrollTo={previewScrollTo} onClose={() => {}} />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-emerald-700" />
                Sections ({activeOrder.length})
              </h3>
              <div className="space-y-1.5 max-h-72 overflow-y-auto">
                {activeOrder.map((key, idx) => {
                  const info = getSectionInfo(key)
                  const isSelected = selectedSectionKey === key
                  return (
                    <div
                      key={key}
                      className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-xs ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                          : 'border-slate-200 bg-slate-50/70 text-slate-800'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSectionKey(key)
                          setPreviewScrollTo(key === 'product' ? 'product-details' : key === 'offer' ? 'offers' : key)
                        }}
                        className="flex-1 text-left font-semibold truncate cursor-pointer"
                      >
                        {idx + 1}. {info.label}
                      </button>
                      {draft && (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => toggleDraftVisibility(key)}
                            className="p-1 rounded hover:bg-slate-200 cursor-pointer"
                            title={info.visible ? 'Visible' : 'Hidden'}
                          >
                            {info.visible ? <Eye className="h-3.5 w-3.5 text-emerald-700" /> : <EyeOff className="h-3.5 w-3.5 text-slate-400" />}
                          </button>
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => updateDraftOrder(idx, -1)}
                            className="p-1 rounded hover:bg-slate-200 disabled:opacity-30 cursor-pointer"
                            aria-label="Move section up"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === activeOrder.length - 1}
                            onClick={() => updateDraftOrder(idx, 1)}
                            className="p-1 rounded hover:bg-slate-200 disabled:opacity-30 cursor-pointer"
                            aria-label="Move section down"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Selected Section Details
              </h3>
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{selectedInfo.label}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      selectedInfo.visible ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {selectedInfo.visible ? 'Visible' : 'Hidden'}
                  </span>
                </div>
                {selectedInfo.title && (
                  <div>
                    <p className="text-[10px] font-semibold uppercase text-slate-400">Title</p>
                    <p className="text-slate-800 font-medium">{selectedInfo.title}</p>
                  </div>
                )}
                {selectedInfo.subtitle && (
                  <div>
                    <p className="text-[10px] font-semibold uppercase text-slate-400">Subtitle</p>
                    <p className="text-slate-600 line-clamp-3">{selectedInfo.subtitle}</p>
                  </div>
                )}
                {!selectedInfo.title && !selectedInfo.subtitle && (
                  <p className="text-slate-500">Select any section from the list to inspect its details.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
