// src/pages/admin/AdminProductsPage.jsx — Product, Offers, Stock, Image Gallery & Landing Page Manager
import { useCallback, useEffect, useState } from 'react'
import {
  Plus,
  Edit3,
  Trash2,
  Upload,
  Star,
  X,
  Loader2,
  Search,
  Package,
} from 'lucide-react'
import {
  createCategory,
  createProduct,
  deleteProduct,
  getAdminProducts,
  updateProduct,
  updateProductStatus,
  uploadSingleImage,
} from '../../api/adminApi'
import { getCategories } from '../../api/categoryApi'
import { useStore } from '../../context/StoreContext'
import PageMeta from '../../components/common/PageMeta'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import ErrorMessage from '../../components/common/ErrorMessage'
import { formatPrice, getErrorMessage } from '../../utils/formatters'

function emptyProductForm() {
  return {
    id: null,
    name: '',
    slug: '',
    sku: '',
    shortDescription: '',
    description: '',
    price: '',
    discountPrice: '',
    stock: 50,
    isActive: true,
    isFeatured: false,
    categoryId: '',
    images: [],
    variants: [],
    landingContent: {
      heroBadge: '',
      heroTitle: '',
      heroSubtitle: '',
      ctaText: 'Order Now — Cash on Delivery',
      benefits: [],
      ingredients: [],
      usageSteps: [],
      reviews: [],
      faqs: [],
    },
  }
}

export default function AdminProductsPage() {
  const { settings } = useStore()
  const currency = settings?.currency || 'BDT'

  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [editorOpen, setEditorOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('basic')
  const [form, setForm] = useState(emptyProductForm)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [modalError, setModalError] = useState(null)
  const [imageUrlInput, setImageUrlInput] = useState('')
  const [newCategoryName, setNewCategoryName] = useState('')

  const loadData = useCallback(() => {
    setLoading(true)
    setError(null)
    Promise.all([
      getAdminProducts({ limit: 50, ...(search.trim() && { search: search.trim() }) }),
      getCategories(),
    ])
      .then(([pRes, cRes]) => {
        setProducts(pRes.data?.data?.items || [])
        setCategories(cRes.data?.data || [])
      })
      .catch((err) => setError(getErrorMessage(err, 'Failed to load products')))
      .finally(() => setLoading(false))
  }, [search])

  useEffect(() => {
    loadData()
  }, [loadData])

  function openCreate() {
    setForm(emptyProductForm())
    setActiveTab('basic')
    setModalError(null)
    setEditorOpen(true)
  }

  function openEdit(product) {
    const lc = product.landingContent || {}
    setForm({
      id: product.id,
      name: product.name || '',
      slug: product.slug || '',
      sku: product.sku || '',
      shortDescription: product.shortDescription || '',
      description: product.description || '',
      price: product.price ?? '',
      discountPrice: product.discountPrice ?? '',
      stock: product.stock ?? 0,
      isActive: Boolean(product.isActive),
      isFeatured: Boolean(product.isFeatured),
      categoryId: product.categoryId || '',
      images: (product.images || []).map((img, i) => ({
        url: img.url,
        altText: img.altText || '',
        isPrimary: Boolean(img.isPrimary),
        sortOrder: img.sortOrder ?? i,
      })),
      variants: (product.variants || []).map((v) => ({
        id: v.id,
        sku: v.sku || '',
        name: v.name || 'Package',
        value: v.value || '',
        stock: v.stock ?? 0,
        priceDiff: v.priceDiff ?? 0,
        isActive: v.isActive !== false,
      })),
      landingContent: {
        heroBadge: lc.heroBadge || '',
        heroTitle: lc.heroTitle || '',
        heroSubtitle: lc.heroSubtitle || '',
        ctaText: lc.ctaText || 'Order Now — Cash on Delivery',
        benefits: Array.isArray(lc.benefits) ? lc.benefits : [],
        ingredients: Array.isArray(lc.ingredients) ? lc.ingredients : [],
        usageSteps: Array.isArray(lc.usageSteps) ? lc.usageSteps : [],
        reviews: Array.isArray(lc.reviews) ? lc.reviews : [],
        faqs: Array.isArray(lc.faqs) ? lc.faqs : [],
      },
    })
    setActiveTab('basic')
    setModalError(null)
    setEditorOpen(true)
  }

  async function handleFileUpload(e) {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return
    setUploading(true)
    setModalError(null)
    try {
      const uploaded = []
      for (const file of files) {
        const res = await uploadSingleImage(file)
        const data = res.data?.data
        if (data?.url) {
          uploaded.push({
            url: data.url,
            altText: form.name || file.name,
            isPrimary: false,
            sortOrder: form.images.length + uploaded.length,
          })
        }
      }
      setForm((prev) => {
        const nextImages = [...prev.images, ...uploaded]
        if (nextImages.length > 0 && !nextImages.some((i) => i.isPrimary)) {
          nextImages[0].isPrimary = true
        }
        return { ...prev, images: nextImages }
      })
    } catch (err) {
      setModalError(getErrorMessage(err, 'Image upload failed'))
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  function handleAddImageUrl() {
    const url = imageUrlInput.trim()
    if (!url) return
    setForm((prev) => {
      const next = [
        ...prev.images,
        {
          url,
          altText: prev.name || 'Product image',
          isPrimary: prev.images.length === 0,
          sortOrder: prev.images.length,
        },
      ]
      return { ...prev, images: next }
    })
    setImageUrlInput('')
  }

  function setPrimaryImage(idx) {
    setForm((prev) => ({
      ...prev,
      images: prev.images.map((img, i) => ({ ...img, isPrimary: i === idx })),
    }))
  }

  function removeImage(idx) {
    setForm((prev) => {
      const next = prev.images.filter((_, i) => i !== idx)
      if (next.length > 0 && !next.some((i) => i.isPrimary)) {
        next[0].isPrimary = true
      }
      return { ...prev, images: next }
    })
  }

  function addVariant() {
    setForm((prev) => ({
      ...prev,
      variants: [
        ...prev.variants,
        { name: 'Package', value: '', sku: '', stock: 25, priceDiff: 0, isActive: true },
      ],
    }))
  }

  function updateVariant(idx, field, val) {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.map((v, i) => (i === idx ? { ...v, [field]: val } : v)),
    }))
  }

  function removeVariant(idx) {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== idx),
    }))
  }

  function updateLandingList(key, updater) {
    setForm((prev) => ({
      ...prev,
      landingContent: {
        ...prev.landingContent,
        [key]: updater(prev.landingContent[key] || []),
      },
    }))
  }

  async function handleQuickCategory() {
    if (!newCategoryName.trim()) return
    try {
      const res = await createCategory({ name: newCategoryName.trim() })
      const cat = res.data?.data
      if (cat) {
        setCategories((prev) => [...prev, cat])
        setForm((prev) => ({ ...prev, categoryId: cat.id }))
        setNewCategoryName('')
      }
    } catch (err) {
      setModalError(getErrorMessage(err, 'Failed to create category'))
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setModalError(null)

    const payload = {
      name: form.name.trim(),
      ...(form.slug.trim() && { slug: form.slug.trim() }),
      sku: form.sku.trim() || null,
      shortDescription: form.shortDescription.trim() || null,
      description: form.description.trim() || null,
      price: Number(form.price),
      discountPrice:
        form.discountPrice === '' || form.discountPrice === null
          ? null
          : Number(form.discountPrice),
      stock: Number(form.stock) || 0,
      isActive: form.isActive,
      isFeatured: form.isFeatured,
      categoryId: form.categoryId || null,
      images: form.images.map((img, i) => ({
        url: img.url,
        altText: img.altText || form.name.trim(),
        isPrimary: Boolean(img.isPrimary),
        sortOrder: i,
      })),
      variants: form.variants.map((v) => ({
        ...(v.id && { id: v.id }),
        sku: v.sku?.trim() || null,
        name: v.name.trim() || 'Package',
        value: v.value.trim(),
        stock: Number(v.stock) || 0,
        priceDiff: Number(v.priceDiff) || 0,
        isActive: v.isActive !== false,
      })),
      landingContent: form.landingContent,
    }

    try {
      if (form.id) {
        await updateProduct(form.id, payload)
      } else {
        await createProduct(payload)
      }
      setEditorOpen(false)
      loadData()
    } catch (err) {
      setModalError(getErrorMessage(err, 'Failed to save product'))
    } finally {
      setSaving(false)
    }
  }

  async function handleToggleActive(product) {
    try {
      await updateProductStatus(product.id, !product.isActive)
      loadData()
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update product status'))
    }
  }

  async function handleSoftDelete(product) {
    if (!window.confirm(`Deactivate "${product.name}"?`)) return
    try {
      await deleteProduct(product.id)
      loadData()
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to deactivate product'))
    }
  }

  return (
    <div className="space-y-6">
      <PageMeta title="Products & Landing Manager" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Products, Offers &amp; Landing Content</h1>
          <p className="text-sm text-slate-500">
            Manage product pricing, package offers, stock, compressed images, and landing page copy.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer self-start"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products by name or SKU..."
          className="input-field pl-9 bg-white"
        />
      </div>

      {/* Product Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-10">
            <LoadingSpinner label="Loading products..." />
          </div>
        ) : error ? (
          <div className="p-6">
            <ErrorMessage message={error} onRetry={loadData} />
          </div>
        ) : products.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">No products found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Pricing</th>
                  <th className="px-4 py-3">Offers / Variants</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((p) => {
                  const thumb =
                    p.images?.find((i) => i.isPrimary)?.url || p.images?.[0]?.url || ''
                  return (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                            {thumb ? (
                              <img src={thumb} alt={p.name} className="w-full h-full object-cover" />
                            ) : (
                              <Package className="h-5 w-5 text-slate-400" />
                            )}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                              {p.name}
                              {p.isFeatured && (
                                <span className="text-[10px] font-bold uppercase bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded">
                                  Primary Landing
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-slate-400">
                              {p.sku || p.slug} {p.category?.name ? `• ${p.category.name}` : ''}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">
                          {formatPrice(p.effectivePrice ?? p.price, currency)}
                        </div>
                        {p.discountPrice && Number(p.discountPrice) < Number(p.price) && (
                          <div className="text-xs text-slate-400 line-through">
                            {formatPrice(p.price, currency)}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {p.variants?.length || 0} option(s)
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                            p.stock <= 5
                              ? 'bg-rose-50 text-rose-700'
                              : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {p.stock}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(p)}
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold cursor-pointer ${
                            p.isActive
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {p.isActive ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(p)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          {p.isActive && (
                            <button
                              type="button"
                              onClick={() => handleSoftDelete(p)}
                              aria-label="Deactivate product"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Product Editor Modal */}
      {editorOpen && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl max-h-[92vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                {form.id ? `Edit: ${form.name}` : 'Create Product'}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Tabs */}
            <div className="px-6 border-b border-slate-200 flex gap-4 overflow-x-auto bg-slate-50">
              {[
                { id: 'basic', label: 'Basic & Pricing' },
                { id: 'variants', label: `Offers / Packages (${form.variants.length})` },
                { id: 'images', label: `Image Gallery (${form.images.length})` },
                { id: 'landing', label: 'Landing Page Sections' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`py-3 text-xs font-semibold border-b-2 whitespace-nowrap cursor-pointer ${
                    activeTab === t.id
                      ? 'border-emerald-600 text-emerald-700'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5 text-sm">
              {modalError && <ErrorMessage message={modalError} />}

              {/* Tab 1: Basic & Pricing */}
              {activeTab === 'basic' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Product Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        SKU
                      </label>
                      <input
                        type="text"
                        value={form.sku}
                        onChange={(e) => setForm((p) => ({ ...p, sku: e.target.value }))}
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
                        value={form.price}
                        onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Offer / Discount Price ({currency})
                      </label>
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        value={form.discountPrice}
                        onChange={(e) => setForm((p) => ({ ...p, discountPrice: e.target.value }))}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Base Stock (Auto-summed if variants exist)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={form.stock}
                        onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Category
                      </label>
                      <div className="flex gap-2">
                        <select
                          value={form.categoryId}
                          onChange={(e) => setForm((p) => ({ ...p, categoryId: e.target.value }))}
                          className="input-field bg-white flex-1"
                        >
                          <option value="">Uncategorized</option>
                          {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={newCategoryName}
                          onChange={(e) => setNewCategoryName(e.target.value)}
                          placeholder="New cat"
                          className="input-field w-28"
                        />
                        <button
                          type="button"
                          onClick={handleQuickCategory}
                          className="btn-secondary text-xs px-2.5"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Short Description
                    </label>
                    <input
                      type="text"
                      value={form.shortDescription}
                      onChange={(e) => setForm((p) => ({ ...p, shortDescription: e.target.value }))}
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Full Product Description
                    </label>
                    <textarea
                      rows={4}
                      value={form.description}
                      onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                      className="input-field"
                    />
                  </div>

                  <div className="flex flex-wrap gap-6 pt-1">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.isActive}
                        onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                      />
                      Active on Storefront
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.isFeatured}
                        onChange={(e) => setForm((p) => ({ ...p, isFeatured: e.target.checked }))}
                      />
                      Primary Single-Product Landing Product (Featured)
                    </label>
                  </div>
                </div>
              )}

              {/* Tab 2: Offers / Variants */}
              {activeTab === 'variants' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-slate-500">
                      Each variant acts as an offer package (e.g., 1 Jar, 2 Jars Combo). Price Diff is added to the base offer price.
                    </p>
                    <button
                      type="button"
                      onClick={addVariant}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Package / Variant
                    </button>
                  </div>

                  {form.variants.length === 0 ? (
                    <p className="text-xs text-slate-500 py-6 text-center border border-dashed border-slate-200 rounded-xl">
                      No variants/packages configured. Product uses base price and base stock.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {form.variants.map((v, idx) => (
                        <div
                          key={v.id || idx}
                          className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50 items-end"
                        >
                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                              Group
                            </label>
                            <input
                              type="text"
                              required
                              value={v.name}
                              onChange={(e) => updateVariant(idx, 'name', e.target.value)}
                              placeholder="Package"
                              className="input-field bg-white"
                            />
                          </div>
                          <div className="sm:col-span-4">
                            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                              Offer Label
                            </label>
                            <input
                              type="text"
                              required
                              value={v.value}
                              onChange={(e) => updateVariant(idx, 'value', e.target.value)}
                              placeholder="2 Jars Combo (Save ৳380)"
                              className="input-field bg-white"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                              Price Diff ({currency})
                            </label>
                            <input
                              type="number"
                              step="0.01"
                              value={v.priceDiff}
                              onChange={(e) => updateVariant(idx, 'priceDiff', e.target.value)}
                              className="input-field bg-white"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                              Stock
                            </label>
                            <input
                              type="number"
                              min={0}
                              value={v.stock}
                              onChange={(e) => updateVariant(idx, 'stock', e.target.value)}
                              className="input-field bg-white"
                            />
                          </div>
                          <div className="sm:col-span-2 flex items-center justify-between gap-2 pb-1">
                            <label className="text-[11px] font-semibold text-slate-600 flex items-center gap-1">
                              <input
                                type="checkbox"
                                checked={v.isActive}
                                onChange={(e) => updateVariant(idx, 'isActive', e.target.checked)}
                              />
                              Active
                            </label>
                            <button
                              type="button"
                              onClick={() => removeVariant(idx)}
                              className="p-1.5 rounded text-rose-600 hover:bg-rose-100 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 3: Image Gallery */}
              {activeTab === 'images' && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                    <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer">
                      {uploading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Upload className="h-4 w-4" />
                      )}
                      <span>{uploading ? 'Optimizing & Uploading...' : 'Upload Images (Sharp WebP)'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        disabled={uploading}
                        onChange={handleFileUpload}
                        className="sr-only"
                      />
                    </label>

                    <div className="flex flex-1 gap-2">
                      <input
                        type="url"
                        value={imageUrlInput}
                        onChange={(e) => setImageUrlInput(e.target.value)}
                        placeholder="Or paste image URL..."
                        className="input-field flex-1"
                      />
                      <button
                        type="button"
                        onClick={handleAddImageUrl}
                        className="btn-secondary text-xs"
                      >
                        Add URL
                      </button>
                    </div>
                  </div>

                  {form.images.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-xl">
                      No product images uploaded yet.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {form.images.map((img, idx) => (
                        <div
                          key={`${img.url}-${idx}`}
                          className={`rounded-xl border-2 overflow-hidden bg-slate-50 ${
                            img.isPrimary ? 'border-emerald-500' : 'border-slate-200'
                          }`}
                        >
                          <div className="aspect-square bg-white">
                            <img
                              src={img.url}
                              alt={img.altText || 'Product'}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="p-2 flex items-center justify-between text-xs">
                            <button
                              type="button"
                              onClick={() => setPrimaryImage(idx)}
                              className={`inline-flex items-center gap-1 font-semibold cursor-pointer ${
                                img.isPrimary ? 'text-emerald-600' : 'text-slate-500 hover:text-slate-800'
                              }`}
                            >
                              <Star className="h-3.5 w-3.5" />
                              {img.isPrimary ? 'Primary' : 'Set Primary'}
                            </button>
                            <button
                              type="button"
                              onClick={() => removeImage(idx)}
                              className="text-rose-600 hover:underline cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 4: Landing Page Sections */}
              {activeTab === 'landing' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Hero Badge
                      </label>
                      <input
                        type="text"
                        value={form.landingContent.heroBadge}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            landingContent: { ...p.landingContent, heroBadge: e.target.value },
                          }))
                        }
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Hero CTA Button Text
                      </label>
                      <input
                        type="text"
                        value={form.landingContent.ctaText}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            landingContent: { ...p.landingContent, ctaText: e.target.value },
                          }))
                        }
                        className="input-field"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Hero Headline
                    </label>
                    <input
                      type="text"
                      value={form.landingContent.heroTitle}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          landingContent: { ...p.landingContent, heroTitle: e.target.value },
                        }))
                      }
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Hero Subtitle
                    </label>
                    <textarea
                      rows={2}
                      value={form.landingContent.heroSubtitle}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          landingContent: { ...p.landingContent, heroSubtitle: e.target.value },
                        }))
                      }
                      className="input-field"
                    />
                  </div>

                  {/* Benefits Editor */}
                  <div className="space-y-2 border-t border-slate-100 pt-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase text-slate-700">Key Benefits</h3>
                      <button
                        type="button"
                        onClick={() =>
                          updateLandingList('benefits', (arr) => [
                            ...arr,
                            { title: '', description: '', icon: 'zap' },
                          ])
                        }
                        className="text-xs font-semibold text-emerald-600 hover:underline cursor-pointer"
                      >
                        + Add Benefit
                      </button>
                    </div>
                    {(form.landingContent.benefits || []).map((b, i) => (
                      <div key={i} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                        <input
                          type="text"
                          placeholder="Benefit title"
                          value={b.title}
                          onChange={(e) =>
                            updateLandingList('benefits', (arr) =>
                              arr.map((it, idx) => (idx === i ? { ...it, title: e.target.value } : it))
                            )
                          }
                          className="input-field sm:col-span-4"
                        />
                        <input
                          type="text"
                          placeholder="Short description"
                          value={b.description}
                          onChange={(e) =>
                            updateLandingList('benefits', (arr) =>
                              arr.map((it, idx) =>
                                idx === i ? { ...it, description: e.target.value } : it
                              )
                            )
                          }
                          className="input-field sm:col-span-7"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateLandingList('benefits', (arr) => arr.filter((_, idx) => idx !== i))
                          }
                          className="text-xs text-rose-600 sm:col-span-1 cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Ingredients Editor */}
                  <div className="space-y-2 border-t border-slate-100 pt-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase text-slate-700">Ingredients</h3>
                      <button
                        type="button"
                        onClick={() =>
                          updateLandingList('ingredients', (arr) => [
                            ...arr,
                            { name: '', amount: '', benefit: '' },
                          ])
                        }
                        className="text-xs font-semibold text-emerald-600 hover:underline cursor-pointer"
                      >
                        + Add Ingredient
                      </button>
                    </div>
                    {(form.landingContent.ingredients || []).map((ing, i) => (
                      <div key={i} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                        <input
                          type="text"
                          placeholder="Ingredient"
                          value={ing.name}
                          onChange={(e) =>
                            updateLandingList('ingredients', (arr) =>
                              arr.map((it, idx) => (idx === i ? { ...it, name: e.target.value } : it))
                            )
                          }
                          className="input-field sm:col-span-4"
                        />
                        <input
                          type="text"
                          placeholder="Amount (e.g. 450 mg)"
                          value={ing.amount}
                          onChange={(e) =>
                            updateLandingList('ingredients', (arr) =>
                              arr.map((it, idx) => (idx === i ? { ...it, amount: e.target.value } : it))
                            )
                          }
                          className="input-field sm:col-span-2"
                        />
                        <input
                          type="text"
                          placeholder="Benefit"
                          value={ing.benefit}
                          onChange={(e) =>
                            updateLandingList('ingredients', (arr) =>
                              arr.map((it, idx) => (idx === i ? { ...it, benefit: e.target.value } : it))
                            )
                          }
                          className="input-field sm:col-span-5"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateLandingList('ingredients', (arr) => arr.filter((_, idx) => idx !== i))
                          }
                          className="text-xs text-rose-600 sm:col-span-1 cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Reviews Editor */}
                  <div className="space-y-2 border-t border-slate-100 pt-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase text-slate-700">Customer Reviews</h3>
                      <button
                        type="button"
                        onClick={() =>
                          updateLandingList('reviews', (arr) => [
                            ...arr,
                            { name: '', location: '', rating: 5, comment: '', verified: true },
                          ])
                        }
                        className="text-xs font-semibold text-emerald-600 hover:underline cursor-pointer"
                      >
                        + Add Review
                      </button>
                    </div>
                    {(form.landingContent.reviews || []).map((rev, i) => (
                      <div key={i} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                        <input
                          type="text"
                          placeholder="Customer Name"
                          value={rev.name}
                          onChange={(e) =>
                            updateLandingList('reviews', (arr) =>
                              arr.map((it, idx) => (idx === i ? { ...it, name: e.target.value } : it))
                            )
                          }
                          className="input-field sm:col-span-3"
                        />
                        <input
                          type="text"
                          placeholder="Location"
                          value={rev.location}
                          onChange={(e) =>
                            updateLandingList('reviews', (arr) =>
                              arr.map((it, idx) => (idx === i ? { ...it, location: e.target.value } : it))
                            )
                          }
                          className="input-field sm:col-span-3"
                        />
                        <input
                          type="text"
                          placeholder="Review text"
                          value={rev.comment}
                          onChange={(e) =>
                            updateLandingList('reviews', (arr) =>
                              arr.map((it, idx) => (idx === i ? { ...it, comment: e.target.value } : it))
                            )
                          }
                          className="input-field sm:col-span-5"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateLandingList('reviews', (arr) => arr.filter((_, idx) => idx !== i))
                          }
                          className="text-xs text-rose-600 sm:col-span-1 cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* FAQs Editor */}
                  <div className="space-y-2 border-t border-slate-100 pt-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase text-slate-700">FAQs</h3>
                      <button
                        type="button"
                        onClick={() =>
                          updateLandingList('faqs', (arr) => [...arr, { question: '', answer: '' }])
                        }
                        className="text-xs font-semibold text-emerald-600 hover:underline cursor-pointer"
                      >
                        + Add FAQ
                      </button>
                    </div>
                    {(form.landingContent.faqs || []).map((faq, i) => (
                      <div key={i} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                        <input
                          type="text"
                          placeholder="Question"
                          value={faq.question}
                          onChange={(e) =>
                            updateLandingList('faqs', (arr) =>
                              arr.map((it, idx) => (idx === i ? { ...it, question: e.target.value } : it))
                            )
                          }
                          className="input-field sm:col-span-5"
                        />
                        <input
                          type="text"
                          placeholder="Answer"
                          value={faq.answer}
                          onChange={(e) =>
                            updateLandingList('faqs', (arr) =>
                              arr.map((it, idx) => (idx === i ? { ...it, answer: e.target.value } : it))
                            )
                          }
                          className="input-field sm:col-span-6"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateLandingList('faqs', (arr) => arr.filter((_, idx) => idx !== i))
                          }
                          className="text-xs text-rose-600 sm:col-span-1 cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="btn-secondary text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {form.id ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
