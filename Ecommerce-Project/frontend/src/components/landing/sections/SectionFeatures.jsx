// src/components/landing/sections/SectionFeatures.jsx
import SectionShell from '../SectionShell'
import { resolveSectionStyle } from '../../../utils/siteStyle'
import { SectionHead, colsClass } from '../sectionTokens.jsx'

export default function SectionFeatures({ section }) {
  const c = section.content || {}
  const st = resolveSectionStyle(section.style)
  const items = Array.isArray(c.items) ? c.items : []

  return (
    <SectionShell id={section.id} st={st} className="py-16 bg-slate-50 border-t border-slate-100" innerClassName="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <SectionHead eyebrow={c.eyebrow} title={c.title} subtitle={c.subtitle} st={st} />
      {items.length > 0 && (
        <div className={`grid ${colsClass(c.columns, 3)} gap-6`}>
          {items.map((feat, i) => (
            <div
              key={feat.id || i}
              className={`bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col ${st.cardClass}`}
              style={st.card}
            >
              {feat.image && (
                <div className="aspect-video bg-slate-100 overflow-hidden">
                  <img src={feat.image} alt={feat.title || ''} loading="lazy" className="w-full h-full object-cover" />
                </div>
              )}
              <div className="p-6 space-y-2 flex-1">
                <h3 className="font-bold text-slate-900 text-lg" style={st.title}>{feat.title}</h3>
                {(feat.description || feat.body) && (
                  <p className="text-sm text-slate-600 leading-relaxed" style={st.body}>{feat.description || feat.body}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </SectionShell>
  )
}
