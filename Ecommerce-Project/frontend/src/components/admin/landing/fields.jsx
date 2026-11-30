// src/components/admin/landing/fields.jsx — small reusable inputs for the Landing Page CMS
import { useState } from 'react'
import { Loader2, Upload, X } from 'lucide-react'
import { uploadSingleImage } from '../../../api/adminApi'
import { getErrorMessage } from '../../../utils/formatters'

const labelCls = 'block text-xs font-semibold text-slate-600 mb-1'

export function TextField({ label, value, onChange, placeholder, textarea = false, rows = 3, maxLength }) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      {textarea ? (
        <textarea rows={rows} value={value || ''} maxLength={maxLength} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className="input-field" />
      ) : (
        <input type="text" value={value || ''} maxLength={maxLength} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className="input-field" />
      )}
    </div>
  )
}

export function ToggleField({ label, checked, onChange }) {
  return (
    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
      <input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  )
}

/** Colour picker + hex box. Empty value = keep the built-in colour. */
export function ColorField({ label, value, onChange }) {
  const valid = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value || '')
  return (
    <div>
      <label className={labelCls}>{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={valid && value.length === 7 ? value : '#ffffff'}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 w-11 rounded-md border border-slate-300 bg-white p-0.5 cursor-pointer shrink-0"
        />
        <input
          type="text"
          value={value || ''}
          placeholder="Default"
          onChange={(e) => onChange(e.target.value.trim())}
          className="input-field"
        />
        {value ? (
          <button type="button" onClick={() => onChange('')} title="Reset to default" className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer shrink-0">
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>
    </div>
  )
}

/** Pixel size. Empty = keep the built-in size. */
export function NumberField({ label, value, onChange, min = 0, max = 200, unit = 'px', placeholder = 'Default' }) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="number"
          min={min}
          max={max}
          value={value ?? ''}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
          className="input-field"
        />
        <span className="text-xs text-slate-500 shrink-0">{unit}</span>
        {value !== null && value !== undefined && value !== '' ? (
          <button type="button" onClick={() => onChange(null)} title="Reset to default" className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer shrink-0">
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>
    </div>
  )
}

export function SelectField({ label, value, onChange, options }) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      <select value={value || ''} onChange={(e) => onChange(e.target.value)} className="input-field">
        {options.map(([val, text]) => (
          <option key={val} value={val}>{text}</option>
        ))}
      </select>
    </div>
  )
}

/** Upload button + URL box + preview. Uploads through the existing /uploads/image endpoint. */
export function ImageField({ label, value, onChange, previewClass = 'w-40 h-24' }) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState(null)

  async function handleFile(file) {
    if (!file) return
    setUploading(true)
    setError(null)
    try {
      const res = await uploadSingleImage(file)
      const url = res.data?.data?.url
      if (url) onChange(url)
    } catch (err) {
      setError(getErrorMessage(err, 'Image upload failed'))
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-2">
      <label className={labelCls}>{label}</label>
      <div className="flex flex-col sm:flex-row gap-2">
        <label className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer shrink-0">
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          <span>{uploading ? 'Uploading...' : 'Upload'}</span>
          <input
            type="file"
            accept="image/*"
            disabled={uploading}
            onChange={(e) => {
              handleFile(e.target.files?.[0])
              e.target.value = ''
            }}
            className="sr-only"
          />
        </label>
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value.trim())}
          placeholder="/uploads/... or https://..."
          className="input-field flex-1"
        />
        {value ? (
          <button type="button" onClick={() => onChange('')} className="px-3 py-2 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer shrink-0">
            Remove
          </button>
        ) : null}
      </div>
      {error && <p className="text-xs text-rose-600">{error}</p>}
      {value ? (
        <div className={`${previewClass} rounded-xl border border-slate-200 overflow-hidden bg-slate-50`}>
          <img src={value} alt="" className="w-full h-full object-contain" />
        </div>
      ) : null}
    </div>
  )
}
