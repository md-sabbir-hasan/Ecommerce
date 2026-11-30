// src/components/landing/sections/SectionStatistics.jsx (lazy)
import SectionShell from '../SectionShell'
import { resolveSectionStyle } from '../../../utils/siteStyle'
import { SectionHead, colsClass } from '../sectionTokens.jsx'

export default function SectionStatistics({ section }) {
  const c = section.content || {}
  const st = resolveSectionStyle(section.style)
  const items = Array.isArray(c.items) ? c.items : []

  return (
    <SectionShell id={section.id} st={st} className="py-16 bg-white" innerClassName="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <SectionHead eyebrow={c.eyebrow} title={c.title} subtitle={c.subtitle} st={st} />
      {items.length > 0 && (
        <div className={`grid ${colsClass(c.columns, 4)} gap-6 sm:gap-8`}>
          {items.map((stat, i) => (
            <div key={i} className={`text-center space-y-1 p-6 ${st.cardClass}`} style={st.card}>
              <p className="text-4xl sm:text-5xl font-extrabold text-emerald-700" style={st.title}>{stat.value}</p>
              <p className="text-base font-bold text-slate-900">{stat.label || stat.title}</p>
              {stat.subtitle && <p className="text-sm text-slate-500">{stat.subtitle}</p>}
            </div>
          ))}
        </div>
      )}
    </SectionShell>
  )
}
