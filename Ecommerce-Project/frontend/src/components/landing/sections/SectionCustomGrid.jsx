// src/components/landing/sections/SectionCustomGrid.jsx (lazy)
import SectionShell from '../SectionShell'
import SmartLink from '../../common/SmartLink'
import { resolveSectionStyle } from '../../../utils/siteStyle'
import { SectionHead, colsClass } from '../sectionTokens.jsx'

export default function SectionCustomGrid({ section }) {
  const c = section.content || {}
  const st = resolveSectionStyle(section.style)
  const items = Array.isArray(c.items) ? c.items : []

  return (
    <SectionShell id={section.id} st={st} className="py-16 bg-white" innerClassName="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <SectionHead eyebrow={c.eyebrow} title={c.title} subtitle={c.subtitle} st={st} />
      {items.length > 0 && (
        <div className={`grid ${colsClass(c.columns, 3)} gap-6`}>
          {items.map((item, i) => {
            const card = (
              <div className={`bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-md transition-shadow flex flex-col ${st.cardClass}`} style={st.card}>
                {item.image && (
                  <div className="aspect-video bg-slate-100 overflow-hidden">
                    <img src={item.image} alt={item.title || ''} loading="lazy" className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="p-5 flex-1 space-y-2">
                  {item.title && <h3 className="font-bold text-slate-900 text-base" style={st.title}>{item.title}</h3>}
                  {item.subtitle && <p className="text-sm font-medium text-emerald-700">{item.subtitle}</p>}
                  {(item.body || item.description) && (
                    <p className="text-sm text-slate-600 leading-relaxed" style={st.body}>{item.body || item.description}</p>
                  )}
                </div>
              </div>
            )
            return (
              <div key={item.id || i}>
                {item.href ? <SmartLink href={item.href} className="block">{card}</SmartLink> : card}
              </div>
            )
          })}
        </div>
      )}
    </SectionShell>
  )
}
