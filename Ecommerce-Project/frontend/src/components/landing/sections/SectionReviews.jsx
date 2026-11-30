// src/components/landing/sections/SectionReviews.jsx
import SectionShell from '../SectionShell'
import { resolveSectionStyle } from '../../../utils/siteStyle'
import { SectionHead, Stars, colsClass } from '../sectionTokens.jsx'

export default function SectionReviews({ section }) {
  const c = section.content || {}
  const st = resolveSectionStyle(section.style)
  const items = (Array.isArray(c.items) ? c.items : []).filter((r) => r.visible !== false)

  return (
    <SectionShell id={section.id} st={st} className="py-16 bg-[#fafaf5]" innerClassName="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <SectionHead eyebrow={c.eyebrow} title={c.title} subtitle={c.subtitle} st={st} />
      {items.length > 0 && (
        <div className={`grid ${colsClass(c.columns, 3)} gap-6`}>
          {items.map((rev, i) => (
            <div key={rev.id || i} className={`bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm ${st.cardClass}`} style={st.card}>
              <Stars rating={rev.rating || 5} />
              <p className="text-sm text-slate-700 leading-relaxed" style={st.body}>&ldquo;{rev.comment || rev.body}&rdquo;</p>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  {rev.avatar && (
                    <img src={rev.avatar} alt={rev.name || ''} loading="lazy" className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900">{rev.name}</p>
                    {rev.location && <p className="text-slate-500">{rev.location}</p>}
                  </div>
                </div>
                {rev.verified !== false && (
                  <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full shrink-0">Verified Buyer</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </SectionShell>
  )
}
