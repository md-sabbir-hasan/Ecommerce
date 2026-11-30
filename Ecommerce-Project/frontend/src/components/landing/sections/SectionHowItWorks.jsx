// src/components/landing/sections/SectionHowItWorks.jsx (lazy)
import SectionShell from '../SectionShell'
import { resolveSectionStyle } from '../../../utils/siteStyle'
import { SectionHead, colsClass } from '../sectionTokens.jsx'

export default function SectionHowItWorks({ section }) {
  const c = section.content || {}
  const st = resolveSectionStyle(section.style)
  const items = Array.isArray(c.items) ? c.items : []

  return (
    <SectionShell id={section.id} st={st} className="py-16 bg-slate-50 border-t border-slate-100" innerClassName="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
      <SectionHead eyebrow={c.eyebrow} title={c.title} subtitle={c.subtitle} st={st} />
      {items.length > 0 && (
        <div className={`grid ${colsClass(c.columns, 3)} gap-8`}>
          {items.map((step, i) => (
            <div key={i} className="flex flex-col items-center text-center space-y-4">
              {step.image ? (
                <img src={step.image} alt={step.title || ''} loading="lazy" className="w-20 h-20 rounded-2xl object-cover border border-emerald-100" />
              ) : (
                <div className="w-14 h-14 rounded-full bg-emerald-700 text-white font-extrabold text-lg flex items-center justify-center shadow-lg" style={st.accent}>
                  {String(i + 1).padStart(2, '0')}
                </div>
              )}
              <h3 className="font-bold text-slate-900 text-base" style={st.title}>{step.title}</h3>
              {(step.body || step.description) && (
                <p className="text-sm text-slate-600 leading-relaxed" style={st.body}>{step.body || step.description}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </SectionShell>
  )
}
