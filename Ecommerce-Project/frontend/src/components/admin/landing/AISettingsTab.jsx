// src/components/admin/landing/AISettingsTab.jsx — Admin Gemini API configuration UI
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  PlugZap,
  ShieldCheck,
  Trash2,
  AlertTriangle,
} from 'lucide-react'
import {
  deleteAIConfigKey,
  getAIConfig,
  testAIConnection,
  updateAIConfig,
} from '../../../api/aiLandingPageApi'
import { getErrorMessage } from '../../../utils/formatters'
import { SelectField, ToggleField } from './fields'

const FALLBACK_MODELS = [
  { id: 'gemini-3.8-flash', label: 'Gemini 3.8 Flash (Recommended)' },
  { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash Lite' },
  { id: 'gemini-4-hydrogen', label: 'Gemini 4 Hydrogen' },
  { id: 'gemini-4-argon', label: 'Gemini 4 Argon' },
]

export default function AISettingsTab({ onConfigChange }) {
  const [config, setConfig] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)
  const [removing, setRemoving] = useState(false)

  // Temporary input only — cleared immediately after submission; never persisted client-side
  const [apiKeyInput, setApiKeyInput] = useState('')
  const [showKeyInput, setShowKeyInput] = useState(false)
  const [isEnabled, setIsEnabled] = useState(false)
  const [model, setModel] = useState('gemini-3.8-flash')

  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(null)
  const [testResult, setTestResult] = useState(null)

  // Keep the latest callback in a ref so loadConfig stays stable. Otherwise an inline
  // parent callback changes every render -> refetch -> parent setState -> endless reload loop.
  const onConfigChangeRef = useRef(onConfigChange)
  useEffect(() => {
    onConfigChangeRef.current = onConfigChange
  }, [onConfigChange])

  const loadConfig = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await getAIConfig()
      const data = res.data?.data || null
      setConfig(data)
      if (data) {
        setIsEnabled(Boolean(data.isEnabled))
        setModel(data.model || 'gemini-3.8-flash')
        onConfigChangeRef.current?.(data)
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load AI configuration'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadConfig()
  }, [loadConfig])

  async function handleSave() {
    if (saving) return
    setSaving(true)
    setError(null)
    setNotice(null)

    try {
      const payload = {
        isEnabled,
        model,
        ...(apiKeyInput.trim() ? { apiKey: apiKeyInput.trim() } : {}),
      }
      const res = await updateAIConfig(payload)
      const updated = res.data?.data || null
      setConfig(updated)
      setApiKeyInput('')
      setShowKeyInput(false)
      if (updated) {
        setIsEnabled(Boolean(updated.isEnabled))
        setModel(updated.model || model)
        onConfigChange?.(updated)
      }
      setNotice(
        apiKeyInput.trim()
          ? 'Gemini API key encrypted and saved on the server.'
          : 'AI configuration updated.'
      )
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to save AI configuration'))
    } finally {
      setSaving(false)
    }
  }

  async function handleTestConnection() {
    if (testing) return
    setTesting(true)
    setError(null)
    setNotice(null)
    setTestResult(null)

    try {
      const payload = {
        model,
        ...(apiKeyInput.trim() ? { apiKey: apiKeyInput.trim() } : {}),
      }
      const res = await testAIConnection(payload)
      const data = res.data?.data || {}
      setTestResult({
        ok: true,
        message: data.message || `Connected to ${data.model || model}`,
        latencyMs: data.latencyMs,
      })
      await loadConfig()
    } catch (err) {
      const msg = getErrorMessage(err, 'Gemini connection test failed')
      setTestResult({ ok: false, message: msg })
      setError(msg)
    } finally {
      setTesting(false)
    }
  }

  async function handleRemoveKey() {
    if (removing || !config?.hasApiKey) return
    if (!window.confirm('Remove the stored Gemini API key and disable AI generation?')) return
    setRemoving(true)
    setError(null)
    setNotice(null)
    setTestResult(null)

    try {
      const res = await deleteAIConfigKey()
      const updated = res.data?.data || null
      setConfig(updated)
      setApiKeyInput('')
      setIsEnabled(false)
      onConfigChange?.(updated)
      setNotice('Gemini API key removed and AI disabled.')
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to remove Gemini API key'))
    } finally {
      setRemoving(false)
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 flex items-center justify-center gap-3 text-sm text-slate-600">
        <Loader2 className="h-5 w-5 animate-spin text-emerald-700" />
        Loading AI settings...
      </div>
    )
  }

  const models = (config?.supportedModels?.length ? config.supportedModels : FALLBACK_MODELS).map((m) => [
    m.id,
    m.label || m.id,
  ])

  const canEnable = Boolean(config?.hasApiKey || apiKeyInput.trim())

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-emerald-700" />
              Google Gemini AI Configuration
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Your API key is encrypted with AES-256-GCM in the database and is never returned to the browser.
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
              config?.hasApiKey
                ? config.isEnabled
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {config?.hasApiKey
              ? config.isEnabled
                ? 'Configured & Enabled'
                : 'Configured (Disabled)'
              : 'No API Key Configured'}
          </span>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {notice && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {testResult && (
          <div
            className={`rounded-xl border px-4 py-3 text-sm flex items-center justify-between gap-2 ${
              testResult.ok
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            <span className="flex items-center gap-2 font-medium">
              {testResult.ok ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0" />
              )}
              {testResult.message}
            </span>
            {testResult.latencyMs !== undefined && (
              <span className="text-xs font-semibold opacity-75">{testResult.latencyMs} ms</span>
            )}
          </div>
        )}

        {/* Current stored key status */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Stored API Key</p>
            <p className="text-sm font-mono font-bold text-slate-900 mt-0.5">
              {config?.hasApiKey ? config.apiKeyMasked : 'Not set'}
            </p>
            {config?.lastTestStatus && (
              <p className="text-[11px] text-slate-500 mt-1">
                Last connection test:{' '}
                <span className={config.lastTestStatus === 'ok' ? 'text-emerald-700 font-semibold' : 'text-rose-600 font-semibold'}>
                  {config.lastTestStatus.toUpperCase()}
                </span>
                {config.lastTestMessage ? ` — ${config.lastTestMessage}` : ''}
              </p>
            )}
          </div>
          {config?.hasApiKey && (
            <button
              type="button"
              disabled={removing}
              onClick={handleRemoveKey}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rose-200 bg-white text-rose-700 hover:bg-rose-50 text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {removing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
              Remove API Key
            </button>
          )}
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {config?.hasApiKey ? 'Update Gemini API Key (leave blank to keep current)' : 'Gemini API Key'}
            </label>
            <div className="relative">
              <input
                type={showKeyInput ? 'text' : 'password'}
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder={config?.hasApiKey ? 'Enter new Gemini API key to replace...' : 'AIza...'}
                autoComplete="off"
                spellCheck={false}
                className="w-full px-3 py-2 pr-10 rounded-lg border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
              <button
                type="button"
                onClick={() => setShowKeyInput((s) => !s)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 cursor-pointer"
                aria-label={showKeyInput ? 'Hide API key' : 'Show API key'}
              >
                {showKeyInput ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <SelectField
              label="Gemini Model"
              value={model}
              onChange={(v) => setModel(v)}
              options={models}
            />
            <div className="pb-1">
              <ToggleField
                label="Enable Gemini AI Builder"
                checked={isEnabled}
                onChange={(v) => {
                  if (v && !canEnable) {
                    setError('Please enter a Gemini API key before enabling AI.')
                    return
                  }
                  setError(null)
                  setIsEnabled(v)
                }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm cursor-pointer disabled:opacity-50"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {saving ? 'Saving...' : 'Save AI Settings'}
            </button>

            <button
              type="button"
              disabled={testing || (!config?.hasApiKey && !apiKeyInput.trim())}
              onClick={handleTestConnection}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm cursor-pointer disabled:opacity-50"
            >
              {testing ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlugZap className="h-4 w-4 text-emerald-700" />}
              {testing ? 'Testing...' : 'Test Connection'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
