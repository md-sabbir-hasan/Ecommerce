// src/pages/admin/AdminSettingsPage.jsx — Delivery Charges, Store Info & Integrations
import { useCallback, useEffect, useState } from 'react'
import { Save, Loader2, CheckCircle2, AlertCircle, Truck, Eye, EyeOff } from 'lucide-react'
import {
  getAdminSettings,
  getCourierBalance,
  getIntegrationsStatus,
  updateAdminSettings,
} from '../../api/adminApi'
import { useStore } from '../../context/StoreContext'
import PageMeta from '../../components/common/PageMeta'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import ErrorMessage from '../../components/common/ErrorMessage'
import { formatPrice, getErrorMessage } from '../../utils/formatters'

export default function AdminSettingsPage() {
  const { refreshSettings } = useStore()

  const [form, setForm] = useState(null)
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)
  const [savedMsg, setSavedMsg] = useState(null)
  const [courierBalance, setCourierBalance] = useState(null)
  const [balanceError, setBalanceError] = useState(null)
  const [savedCreds, setSavedCreds] = useState({ has: false, masked: null })
  const [showSecret, setShowSecret] = useState(false)

  const loadAll = useCallback(() => {
    setLoading(true)
    setError(null)
    Promise.all([getAdminSettings(), getIntegrationsStatus()])
      .then(([sRes, stRes]) => {
        const s = sRes.data?.data
        setForm({
          storeName: s?.storeName || '',
          storePhone: s?.storePhone || '',
          storeEmail: s?.storeEmail || '',
          storeAddress: s?.storeAddress || '',
          whatsappNumber: s?.whatsappNumber || '',
          announcementText: s?.announcementText || '',
          insideDhakaCharge: s?.insideDhakaCharge ?? 60,
          outsideDhakaCharge: s?.outsideDhakaCharge ?? 120,
          freeDeliveryMinOrder: s?.freeDeliveryMinOrder ?? '',
          currency: s?.currency || 'BDT',
          gtmId: s?.gtmId || '',
          ga4MeasurementId: s?.ga4MeasurementId || '',
          fbPixelId: s?.fbPixelId || '',
          telegramEnabled: Boolean(s?.telegramEnabled),
          steadfastEnabled: Boolean(s?.steadfastEnabled),
          steadfastApiKey: '',
          steadfastSecretKey: '',
        })
        setSavedCreds({
          has: Boolean(s?.steadfastHasCredentials),
          masked: s?.steadfastApiKeyMasked || null,
        })
        setStatus(stRes.data?.data || null)
      })
      .catch((err) => setError(getErrorMessage(err, 'Failed to load store settings')))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setSavedMsg(null)
    setError(null)
    try {
      await updateAdminSettings({
        ...form,
        insideDhakaCharge: Number(form.insideDhakaCharge),
        outsideDhakaCharge: Number(form.outsideDhakaCharge),
        freeDeliveryMinOrder:
          form.freeDeliveryMinOrder === '' || form.freeDeliveryMinOrder === null
            ? null
            : Number(form.freeDeliveryMinOrder),
        gtmId: form.gtmId.trim() || null,
        ga4MeasurementId: form.ga4MeasurementId.trim() || null,
        fbPixelId: form.fbPixelId.trim() || null,
        whatsappNumber: form.whatsappNumber.trim() || null,
        announcementText: form.announcementText.trim() || null,
        // Blank = keep the saved key (never overwrite with an empty value)
        steadfastApiKey: form.steadfastApiKey.trim() || undefined,
        steadfastSecretKey: form.steadfastSecretKey.trim() || undefined,
      })
      setForm((p) => ({ ...p, steadfastApiKey: '', steadfastSecretKey: '' }))
      setShowSecret(false)
      const [sRes, stRes] = await Promise.all([getAdminSettings(), getIntegrationsStatus()])
      setSavedCreds({
        has: Boolean(sRes.data?.data?.steadfastHasCredentials),
        masked: sRes.data?.data?.steadfastApiKeyMasked || null,
      })
      setStatus(stRes.data?.data || null)
      if (refreshSettings) await refreshSettings()
      setSavedMsg('Store settings saved successfully.')
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update settings'))
    } finally {
      setSaving(false)
    }
  }

  async function handleClearCredentials() {
    if (!window.confirm('Remove the saved Steadfast API Key and Secret Key?')) return
    setSaving(true)
    setSavedMsg(null)
    setError(null)
    try {
      await updateAdminSettings({ clearSteadfastCredentials: true })
      setSavedCreds({ has: false, masked: null })
      setCourierBalance(null)
      const stRes = await getIntegrationsStatus()
      setStatus(stRes.data?.data || null)
      setSavedMsg('Steadfast credentials removed.')
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to remove credentials'))
    } finally {
      setSaving(false)
    }
  }

  async function handleCheckBalance() {
    setBalanceError(null)
    try {
      const res = await getCourierBalance('STEADFAST')
      setCourierBalance(res.data?.data?.currentBalance)
    } catch (err) {
      setBalanceError(getErrorMessage(err, 'Unable to fetch Steadfast balance'))
    }
  }

  if (loading) return <LoadingSpinner label="Loading settings..." fullHeight />
  if (!form) return <ErrorMessage message={error} onRetry={loadAll} />

  const integrationRows = [
    { label: 'Cloudinary Image CDN', active: status?.cloudinaryConfigured, note: 'Falls back to local /uploads when unset' },
    { label: 'Telegram Bot Alerts', active: status?.telegramConfigured, note: 'Configured via TELEGRAM_BOT_TOKEN & CHAT_ID' },
    { label: 'Steadfast Courier API', active: status?.steadfastConfigured, note: 'Set the API Key & Secret Key in the Steadfast Courier section' },
    { label: 'Meta Conversions API (CAPI)', active: status?.metaCapiConfigured, note: 'Configured via FB_CAPI_ACCESS_TOKEN' },
    { label: 'GA4 Measurement Protocol', active: status?.ga4MeasurementProtocolConfigured, note: 'Configured via GA4_API_SECRET' },
  ]

  return (
    <div className="space-y-6">
      <PageMeta title="Store Settings" />

      <div>
        <h1 className="text-2xl font-bold text-slate-900">Store &amp; Delivery Settings</h1>
        <p className="text-sm text-slate-500">
          Configure store details, Inside/Outside Dhaka shipping charges, and tracking pixels.
        </p>
      </div>

      {savedMsg && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800 font-medium">
          {savedMsg}
        </div>
      )}
      {error && <ErrorMessage message={error} />}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Store Info */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Store Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Store Name</label>
                <input
                  type="text"
                  required
                  value={form.storeName}
                  onChange={(e) => setForm((p) => ({ ...p, storeName: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Support Phone</label>
                <input
                  type="text"
                  value={form.storePhone}
                  onChange={(e) => setForm((p) => ({ ...p, storePhone: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">WhatsApp Number</label>
                <input
                  type="text"
                  value={form.whatsappNumber}
                  onChange={(e) => setForm((p) => ({ ...p, whatsappNumber: e.target.value }))}
                  placeholder="017XXXXXXXX"
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Support Email</label>
                <input
                  type="email"
                  value={form.storeEmail}
                  onChange={(e) => setForm((p) => ({ ...p, storeEmail: e.target.value }))}
                  className="input-field"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Store Address</label>
              <input
                type="text"
                value={form.storeAddress}
                onChange={(e) => setForm((p) => ({ ...p, storeAddress: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Top Announcement Bar Text
              </label>
              <input
                type="text"
                value={form.announcementText}
                onChange={(e) => setForm((p) => ({ ...p, announcementText: e.target.value }))}
                placeholder="Cash on Delivery Nationwide • Free Delivery on Combo Packs"
                className="input-field"
              />
            </div>
          </div>

          {/* Delivery Charges */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Delivery Charges</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Inside Dhaka ({form.currency})
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={form.insideDhakaCharge}
                  onChange={(e) => setForm((p) => ({ ...p, insideDhakaCharge: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Outside Dhaka ({form.currency})
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={form.outsideDhakaCharge}
                  onChange={(e) => setForm((p) => ({ ...p, outsideDhakaCharge: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Free Delivery Min Order (Optional)
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.freeDeliveryMinOrder}
                  onChange={(e) => setForm((p) => ({ ...p, freeDeliveryMinOrder: e.target.value }))}
                  placeholder="Leave blank to disable"
                  className="input-field"
                />
              </div>
            </div>
          </div>

          {/* Analytics IDs */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                GA4, GTM &amp; Facebook Pixel (Public Tracking IDs)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Server-side CAPI &amp; GA4 secrets remain securely in backend environment variables.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">GTM Container ID</label>
                <input
                  type="text"
                  value={form.gtmId}
                  onChange={(e) => setForm((p) => ({ ...p, gtmId: e.target.value }))}
                  placeholder="GTM-XXXXXXX"
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">GA4 Measurement ID</label>
                <input
                  type="text"
                  value={form.ga4MeasurementId}
                  onChange={(e) => setForm((p) => ({ ...p, ga4MeasurementId: e.target.value }))}
                  placeholder="G-XXXXXXXXXX"
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Facebook Pixel ID</label>
                <input
                  type="text"
                  value={form.fbPixelId}
                  onChange={(e) => setForm((p) => ({ ...p, fbPixelId: e.target.value }))}
                  placeholder="123456789012345"
                  className="input-field"
                />
              </div>
            </div>
          </div>

          {/* Steadfast Courier credentials */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Steadfast Courier</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Get these from your Steadfast merchant panel (API settings). Keys are stored encrypted and are never shown again in full.
              </p>
            </div>

            {savedCreds.has ? (
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-800 flex items-center justify-between gap-3">
                <span>
                  Keys saved{savedCreds.masked ? ` (API Key ${savedCreds.masked})` : ''}. Leave the fields blank to keep them.
                </span>
                <button
                  type="button"
                  onClick={handleClearCredentials}
                  className="font-semibold text-rose-600 hover:underline cursor-pointer shrink-0"
                >
                  Remove
                </button>
              </div>
            ) : (
              <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-800">
                No keys saved yet. Courier dispatch will not work until you add them.
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">API Key</label>
                <input
                  type="text"
                  autoComplete="off"
                  value={form.steadfastApiKey}
                  onChange={(e) => setForm((p) => ({ ...p, steadfastApiKey: e.target.value }))}
                  placeholder={savedCreds.has ? 'Enter new key to replace' : 'Paste Steadfast API Key'}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Secret Key</label>
                <div className="relative">
                  <input
                    type={showSecret ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={form.steadfastSecretKey}
                    onChange={(e) => setForm((p) => ({ ...p, steadfastSecretKey: e.target.value }))}
                    placeholder={savedCreds.has ? 'Enter new secret to replace' : 'Paste Steadfast Secret Key'}
                    className="input-field pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSecret((v) => !v)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label={showSecret ? 'Hide secret' : 'Show secret'}
                  >
                    {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>
            <p className="text-xs text-slate-500">
              After saving, use “Check Steadfast Balance” on the right to confirm the keys work.
            </p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm cursor-pointer disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save All Settings
          </button>
        </div>

        {/* Right Col: Integration Toggles & Backend Health */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Automation Toggles</h2>
            <label className="flex items-start gap-3 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.telegramEnabled}
                onChange={(e) => setForm((p) => ({ ...p, telegramEnabled: e.target.checked }))}
                className="mt-1"
              />
              <div>
                <p className="font-semibold text-slate-900">Telegram New-Order Alerts</p>
                <p className="text-xs text-slate-500">
                  Send instant order summaries to Telegram when customers place orders.
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.steadfastEnabled}
                onChange={(e) => setForm((p) => ({ ...p, steadfastEnabled: e.target.checked }))}
                className="mt-1"
              />
              <div>
                <p className="font-semibold text-slate-900">Steadfast Courier Dispatch</p>
                <p className="text-xs text-slate-500">
                  Enable Steadfast parcel creation and status tracking on orders.
                </p>
              </div>
            </label>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Server Integration Status</h2>
            <ul className="space-y-3">
              {integrationRows.map((row) => (
                <li key={row.label} className="flex items-start gap-2.5 text-xs">
                  {row.active ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="font-semibold text-slate-800">{row.label}</p>
                    <p className="text-slate-500">{row.note}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="pt-3 border-t border-slate-100 space-y-2">
              <button
                type="button"
                onClick={handleCheckBalance}
                className="w-full py-2 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Truck className="h-3.5 w-3.5" />
                Check Steadfast Balance
              </button>
              {courierBalance !== null && courierBalance !== undefined && (
                <p className="text-xs font-semibold text-emerald-700 text-center">
                  Current Balance: {formatPrice(courierBalance, form.currency)}
                </p>
              )}
              {balanceError && <p className="text-xs text-rose-600 text-center">{balanceError}</p>}
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
