// src/components/admin/landing/CustomBlocksTab.jsx — add / edit / remove your own page blocks
import { useState } from 'react'
import { ArrowDown, ArrowUp, ChevronDown, Eye, EyeOff, FileText, Image as ImageIcon, Megaphone, Plus, Trash2 } from 'lucide-react'
import { ImageField, SelectField, TextField, ToggleField } from './fields'
import StyleEditor from './StyleEditor'
import { getSectionMeta } from '../../landing/sectionRegistry'

const TYPES = {
  text: { label: 'Text block', hint: 'Heading + paragraph, optional image beside it', Icon: FileText },
  image: { label: 'Image block', hint: 'A full image with optional heading and link', Icon: ImageIcon },
  banner: { label: 'Banner', hint: 'Bold headline on a coloured / image background with a button', Icon: Megaphone },
}

export default function CustomBlocksTab({
  blocks,
  engineSections = [],
  sectionOrder,
  onAdd,
  onUpdate,
  onDelete,
  onMove,
  onUpdateEngineSection,
  onDeleteEngineSection,
}) {
  const [openId, setOpenId] = useState(null)

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
      <div>
        <h2 className="text-base font-bold text-slate-900">Custom Blocks</h2>
        <p className="text-xs text-slate-500 mt-1">
          Add your own sections anywhere on the landing page. New blocks are added at the end; change their position in
          the “Section Order” tab. Up to 20 blocks.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {Object.entries(TYPES).map(([type, { label, hint, Icon }]) => (
          <button
            key={type}
            type="button"
            disabled={blocks.length >= 20}
            onClick={() => setOpenId(onAdd(type))}
            className="text-left rounded-xl border border-dashed border-emerald-300 bg-emerald-50/40 hover:bg-emerald-50 p-4 cursor-pointer disabled:opacity-50"
          >
            <span className="inline-flex items-center gap-2 text-sm font-bold text-emerald-900">
              <Plus className="h-4 w-4" />
              <Icon className="h-4 w-4" />
              {label}
            </span>
            <span className="block text-xs text-slate-600 mt-1">{hint}</span>
          </button>
        ))}
      </div>

      {blocks.length === 0 && <p className="text-sm text-slate-500">No custom blocks yet.</p>}

      <div className="space-y-3">
        {blocks.map((b) => {
          const open = openId === b.id
          const { Icon, label } = TYPES[b.type] || TYPES.text
          const pos = sectionOrder.indexOf(b.id)
          const set = (patch) => onUpdate(b.id, patch)
          return (
            <div key={b.id} className="rounded-xl border border-slate-200 bg-slate-50/60">
              <div className="flex items-center gap-2 px-4 py-3">
                <button type="button" onClick={() => setOpenId(open ? null : b.id)} className="flex-1 flex items-center gap-2 text-left cursor-pointer min-w-0">
                  <Icon className="h-4 w-4 text-emerald-700 shrink-0" />
                  <span className="font-semibold text-sm text-slate-900 truncate">{b.name || b.title || label}</span>
                  <span className="text-[10px] font-semibold uppercase text-slate-500 bg-slate-200 px-1.5 py-0.5 rounded shrink-0">{label}</span>
                  <ChevronDown className={`h-4 w-4 text-slate-500 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
                </button>
                <button type="button" onClick={() => set({ visible: b.visible === false })} title={b.visible === false ? 'Hidden' : 'Visible'} className="p-1.5 rounded hover:bg-slate-200 cursor-pointer">
                  {b.visible === false ? <EyeOff className="h-4 w-4 text-slate-500" /> : <Eye className="h-4 w-4 text-emerald-700" />}
                </button>
                <button type="button" disabled={pos <= 0} onClick={() => onMove(b.id, -1)} className="p-1.5 rounded hover:bg-slate-200 disabled:opacity-40 cursor-pointer" aria-label="Move up"><ArrowUp className="h-4 w-4" /></button>
                <button type="button" disabled={pos < 0 || pos === sectionOrder.length - 1} onClick={() => onMove(b.id, 1)} className="p-1.5 rounded hover:bg-slate-200 disabled:opacity-40 cursor-pointer" aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
                <button
                  type="button"
                  onClick={() => { if (window.confirm('Delete this block?')) onDelete(b.id) }}
                  className="p-1.5 rounded text-rose-600 hover:bg-rose-50 cursor-pointer"
                  aria-label="Delete block"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              {open && (
                <div className="px-4 pb-5 pt-3 space-y-4 border-t border-slate-200">
                  <TextField label="Admin label (only you see this)" value={b.name} onChange={(v) => set({ name: v })} maxLength={80} />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <TextField label="Small label above title" value={b.eyebrow} onChange={(v) => set({ eyebrow: v })} maxLength={120} />
                    <TextField label={b.type === 'image' ? 'Heading (optional)' : 'Title'} value={b.title} onChange={(v) => set({ title: v })} maxLength={250} />
                  </div>
                  <TextField label={b.type === 'image' ? 'Caption under the image' : 'Subtitle'} value={b.subtitle} onChange={(v) => set({ subtitle: v })} textarea rows={2} maxLength={500} />
                  {b.type !== 'image' && (
                    <TextField label="Paragraph text" value={b.body} onChange={(v) => set({ body: v })} textarea rows={5} maxLength={4000} />
                  )}

                  {(b.type === 'text' || b.type === 'image') && (
                    <div className="space-y-3">
                      <ImageField
                        label={b.type === 'image' ? 'Image *' : 'Image beside the text (optional)'}
                        value={b.image}
                        onChange={(v) => set({ image: v })}
                        previewClass="w-48 h-28"
                      />
                      {b.image && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <TextField label="Image description (for accessibility)" value={b.imageAlt} onChange={(v) => set({ imageAlt: v })} maxLength={200} />
                          {b.type === 'text' ? (
                            <SelectField label="Image position" value={b.imagePosition || 'right'} onChange={(v) => set({ imagePosition: v })} options={[['right', 'Right of text'], ['left', 'Left of text']]} />
                          ) : (
                            <SelectField label="Image width" value={b.imageWidth || 'normal'} onChange={(v) => set({ imageWidth: v })} options={[['narrow', 'Narrow'], ['normal', 'Normal'], ['wide', 'Wide'], ['full', 'Full width']]} />
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {b.type === 'image' ? (
                    <TextField label="Link (optional, makes the image clickable)" value={b.buttonHref} onChange={(v) => set({ buttonHref: v.trim() })} placeholder="/#checkout-form or https://..." />
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <TextField label="Button text (empty = no button)" value={b.buttonText} onChange={(v) => set({ buttonText: v })} maxLength={60} />
                      <TextField label="Button link" value={b.buttonHref} onChange={(v) => set({ buttonHref: v.trim() })} placeholder="/#checkout-form or https://..." />
                    </div>
                  )}
                  <ToggleField label="Show this block" checked={b.visible !== false} onChange={(v) => set({ visible: v })} />

                  <StyleEditor value={b.style} onChange={(style) => set({ style })} withCards={false} />
                </div>
              )}
            </div>
          )
        })}
      </div>

      {engineSections.length > 0 && (
        <div className="pt-5 border-t border-slate-200 space-y-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Dynamic Engine Sections</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Edit content, visibility, order, and styling for v2 dynamic sections.
            </p>
          </div>
          {engineSections.map((sec) => {
            const open = openId === sec.id
            const meta = getSectionMeta(sec.type)
            const typeLabel = meta?.label || sec.type
            const c = sec.content || {}
            const pos = sectionOrder.indexOf(sec.id)
            const setContent = (patch) =>
              onUpdateEngineSection?.(sec.id, { content: { ...c, ...patch } })
            return (
              <div key={sec.id} className="rounded-xl border border-slate-200 bg-slate-50/60">
                <div className="flex items-center gap-2 px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setOpenId(open ? null : sec.id)}
                    className="flex-1 flex items-center gap-2 text-left cursor-pointer min-w-0"
                  >
                    <FileText className="h-4 w-4 text-emerald-700 shrink-0" />
                    <span className="font-semibold text-sm text-slate-900 truncate">
                      {c.title || c.name || typeLabel}
                    </span>
                    <span className="text-[10px] font-semibold uppercase text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded shrink-0">
                      {typeLabel}
                    </span>
                    <ChevronDown className={`h-4 w-4 text-slate-500 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateEngineSection?.(sec.id, { visible: sec.visible === false })}
                    title={sec.visible === false ? 'Hidden' : 'Visible'}
                    className="p-1.5 rounded hover:bg-slate-200 cursor-pointer"
                  >
                    {sec.visible === false ? <EyeOff className="h-4 w-4 text-slate-500" /> : <Eye className="h-4 w-4 text-emerald-700" />}
                  </button>
                  <button type="button" disabled={pos <= 0} onClick={() => onMove(sec.id, -1)} className="p-1.5 rounded hover:bg-slate-200 disabled:opacity-40 cursor-pointer" aria-label="Move up"><ArrowUp className="h-4 w-4" /></button>
                  <button type="button" disabled={pos < 0 || pos === sectionOrder.length - 1} onClick={() => onMove(sec.id, 1)} className="p-1.5 rounded hover:bg-slate-200 disabled:opacity-40 cursor-pointer" aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
                  {onDeleteEngineSection && (
                    <button
                      type="button"
                      onClick={() => { if (window.confirm('Delete this section?')) onDeleteEngineSection(sec.id) }}
                      className="p-1.5 rounded text-rose-600 hover:bg-rose-50 cursor-pointer"
                      aria-label="Delete section"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {open && (
                  <div className="px-4 pb-5 pt-3 space-y-4 border-t border-slate-200">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <TextField label="Eyebrow" value={c.eyebrow} onChange={(v) => setContent({ eyebrow: v })} maxLength={120} />
                      <TextField label="Title" value={c.title} onChange={(v) => setContent({ title: v })} maxLength={250} />
                    </div>
                    <TextField label="Subtitle" value={c.subtitle} onChange={(v) => setContent({ subtitle: v })} textarea rows={2} maxLength={500} />
                    <TextField label="Body text" value={c.body} onChange={(v) => setContent({ body: v })} textarea rows={4} maxLength={4000} />
                    <ImageField label="Image (optional)" value={c.image} onChange={(v) => setContent({ image: v })} previewClass="w-48 h-28" />
                    <ToggleField label="Show this section" checked={sec.visible !== false} onChange={(v) => onUpdateEngineSection?.(sec.id, { visible: v })} />
                    <StyleEditor
                      value={sec.style}
                      onChange={(style) => onUpdateEngineSection?.(sec.id, { style })}
                      withCards
                    />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
