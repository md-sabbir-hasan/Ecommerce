// src/components/admin/landing/StyleEditor.jsx — per-section design controls (colours, background, text size, spacing)
import { useState } from 'react'
import { ChevronDown, Palette, RotateCcw } from 'lucide-react'
import { ColorField, ImageField, NumberField, SelectField } from './fields'

export default function StyleEditor({ value, onChange, withCards = true, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen)
  const s = value || {}
  const set = (patch) => onChange({ ...s, ...patch })
  const hasAny = Object.values(s).some((v) => v !== '' && v !== null && v !== undefined && v !== 0)

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/60">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-2 px-4 py-3 text-left cursor-pointer"
      >
        <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-800">
          <Palette className="h-4 w-4 text-emerald-700" />
          Design &amp; Style
          {hasAny && <span className="text-[10px] font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">Customized</span>}
        </span>
        <ChevronDown className={`h-4 w-4 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="px-4 pb-5 space-y-6 border-t border-slate-200 pt-4">
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Background</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <ColorField label="Background colour" value={s.bgColor} onChange={(v) => set({ bgColor: v })} />
              <NumberField label="Image overlay darkness" value={s.bgOverlay || null} onChange={(v) => set({ bgOverlay: v ?? 0 })} min={0} max={100} unit="%" placeholder="0" />
            </div>
            <ImageField label="Background image" value={s.bgImage} onChange={(v) => set({ bgImage: v })} previewClass="w-48 h-28" />
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Colours</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <ColorField label="Text colour" value={s.textColor} onChange={(v) => set({ textColor: v })} />
              <ColorField label="Heading colour" value={s.headingColor} onChange={(v) => set({ headingColor: v })} />
              <ColorField label="Accent (label, buttons, icons)" value={s.accentColor} onChange={(v) => set({ accentColor: v })} />
              {withCards && <ColorField label="Card background" value={s.cardBgColor} onChange={(v) => set({ cardBgColor: v })} />}
              {withCards && <ColorField label="Card text colour" value={s.cardTextColor} onChange={(v) => set({ cardTextColor: v })} />}
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Text size (desktop, shrinks automatically on mobile)</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <NumberField label="Small label" value={s.eyebrowSize} onChange={(v) => set({ eyebrowSize: v })} min={8} max={40} />
              <NumberField label="Title" value={s.titleSize} onChange={(v) => set({ titleSize: v })} min={14} max={120} />
              <NumberField label="Subtitle" value={s.subtitleSize} onChange={(v) => set({ subtitleSize: v })} min={10} max={60} />
              <NumberField label="Body text" value={s.bodySize} onChange={(v) => set({ bodySize: v })} min={10} max={40} />
            </div>
            <SelectField
              label="Title weight"
              value={s.titleWeight}
              onChange={(v) => set({ titleWeight: v })}
              options={[['', 'Default'], ['normal', 'Normal'], ['medium', 'Medium'], ['semibold', 'Semi-bold'], ['bold', 'Bold'], ['extrabold', 'Extra-bold'], ['black', 'Black']]}
            />
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Layout</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <SelectField label="Text alignment" value={s.align} onChange={(v) => set({ align: v })} options={[['', 'Default'], ['left', 'Left'], ['center', 'Center'], ['right', 'Right']]} />
              <SelectField label="Content width" value={s.maxWidth} onChange={(v) => set({ maxWidth: v })} options={[['', 'Default'], ['narrow', 'Narrow'], ['normal', 'Normal'], ['wide', 'Wide'], ['full', 'Full width']]} />
              <NumberField label="Top / bottom space" value={s.paddingY} onChange={(v) => set({ paddingY: v })} min={0} max={240} />
            </div>
          </div>

          <button
            type="button"
            onClick={() => onChange({})}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 px-3 py-2 rounded-lg cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset this section to default design
          </button>
        </div>
      )}
    </div>
  )
}
