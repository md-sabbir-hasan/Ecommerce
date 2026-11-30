// src/components/landing/sections/SectionComparison.jsx (lazy)
import { CheckCircle2, XCircle } from 'lucide-react'
import SectionShell from '../SectionShell'
import { resolveSectionStyle } from '../../../utils/siteStyle'
import { SectionHead } from '../sectionTokens.jsx'

export default function SectionComparison({ section }) {
  const c = section.content || {}
  const st = resolveSectionStyle(section.style)
  const items = Array.isArray(c.items) ? c.items : []
  const leftLabel = c.leftLabel || 'Others'
  const rightLabel = c.rightLabel || 'Our Product'

  return (
    <SectionShell id={section.id} st={st} className="py-16 bg-white" innerClassName="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
      <SectionHead eyebrow={c.eyebrow} title={c.title} subtitle={c.subtitle} st={st} />
      {items.length > 0 && (
        <div className="rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="grid grid-cols-3 bg-emerald-700 text-white text-xs font-bold uppercase tracking-wide">
            <div className="p-4">Feature</div>
            <div className="p-4 text-center border-l border-emerald-600">{leftLabel}</div>
            <div className="p-4 text-center border-l border-emerald-600">{rightLabel}</div>
          </div>
          {items.map((row, i) => (
            <div key={i} className={`grid grid-cols-3 text-sm ${i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}`}>
              <div className="p-4 font-medium text-slate-900 flex items-center">{row.label || row.title}</div>
              <div className="p-4 border-l border-slate-100 flex items-center justify-center">
                {typeof row.left === 'boolean' ? (
                  row.left ? <CheckCircle2 className="h-5 w-5 text-emerald-600" /> : <XCircle className="h-5 w-5 text-rose-400" />
                ) : (
                  <span className="text-slate-600 text-center">{row.left ?? row.badge ?? '—'}</span>
                )}
              </div>
              <div className="p-4 border-l border-slate-100 flex items-center justify-center">
                {typeof row.right === 'boolean' ? (
                  row.right ? <CheckCircle2 className="h-5 w-5 text-emerald-600" /> : <XCircle className="h-5 w-5 text-rose-400" />
                ) : (
                  <span className="font-semibold text-emerald-700 text-center">{row.right ?? row.value ?? '✓'}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </SectionShell>
  )
}
