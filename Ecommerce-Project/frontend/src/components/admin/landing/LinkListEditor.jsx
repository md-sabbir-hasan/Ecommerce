// src/components/admin/landing/LinkListEditor.jsx — add / reorder / hide menu or footer links
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import { newId } from '../../../utils/siteStyle'

export default function LinkListEditor({ items = [], onChange, max = 10, addLabel = 'Add link' }) {
  const update = (i, patch) => onChange(items.map((it, idx) => (idx === i ? { ...it, ...patch } : it)))
  const move = (i, dir) => {
    const t = i + dir
    if (t < 0 || t >= items.length) return
    const next = [...items]
    const [it] = next.splice(i, 1)
    next.splice(t, 0, it)
    onChange(next)
  }

  return (
    <div className="space-y-2">
      {items.map((it, i) => (
        <div key={it.id || i} className="flex flex-wrap sm:flex-nowrap items-center gap-2 rounded-lg border border-slate-200 bg-white p-2">
          <input
            type="text"
            value={it.label || ''}
            onChange={(e) => update(i, { label: e.target.value })}
            placeholder="Label"
            className="input-field sm:w-40"
          />
          <input
            type="text"
            value={it.href || ''}
            onChange={(e) => update(i, { href: e.target.value.trim() })}
            placeholder="/#faq, /track-order or https://..."
            className="input-field flex-1 min-w-[10rem]"
          />
          <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 cursor-pointer shrink-0">
            <input type="checkbox" checked={it.visible !== false} onChange={(e) => update(i, { visible: e.target.checked })} />
            Show
          </label>
          <div className="flex items-center shrink-0">
            <button type="button" onClick={() => move(i, -1)} className="p-1.5 rounded hover:bg-slate-100 cursor-pointer" aria-label="Move up"><ArrowUp className="h-4 w-4" /></button>
            <button type="button" onClick={() => move(i, 1)} className="p-1.5 rounded hover:bg-slate-100 cursor-pointer" aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
            <button type="button" onClick={() => onChange(items.filter((_, idx) => idx !== i))} className="p-1.5 rounded text-rose-600 hover:bg-rose-50 cursor-pointer" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
          </div>
        </div>
      ))}
      {items.length < max && (
        <button
          type="button"
          onClick={() => onChange([...items, { id: newId('link'), label: '', href: '', visible: true }])}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 px-3 py-2 rounded-lg cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          {addLabel}
        </button>
      )}
    </div>
  )
}
