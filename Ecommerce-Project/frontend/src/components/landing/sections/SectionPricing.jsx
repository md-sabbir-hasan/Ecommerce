// src/components/landing/sections/SectionPricing.jsx (lazy)
import { CheckCircle2 } from 'lucide-react'
import SectionShell from '../SectionShell'
import { resolveSectionStyle } from '../../../utils/siteStyle'
import { SectionHead, colsClass } from '../sectionTokens.jsx'

export default function SectionPricing({ section }) {
  const c = section.content || {}
  const st = resolveSectionStyle(section.style)
  const items = Array.isArray(c.items) ? c.items : []

  return (
    <SectionShell id={section.id} st={st} className="py-16 bg-slate-50" innerClassName="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <SectionHead eyebrow={c.eyebrow} title={c.title} subtitle={c.subtitle} st={st} />
      {items.length > 0 && (
        <div className={`grid ${colsClass(c.columns || items.length, 3)} gap-6`}>
          {items.map((plan, i) => {
            const featured = plan.featured === true
            const featureList = Array.isArray(plan.items) ? plan.items : []
            return (
              <div
                key={plan.id || i}
                className={`rounded-2xl border-2 p-7 flex flex-col ${featured ? 'border-emerald-500 bg-white shadow-2xl scale-[1.02]' : 'border-slate-200 bg-white shadow-sm'} ${st.cardClass}`}
                style={st.card}
              >
                {featured && (
                  <span className="inline-block self-start mb-3 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase">
                    Most Popular
                  </span>
                )}
                <h3 className="text-lg font-extrabold text-slate-900 mb-1" style={st.title}>{plan.title}</h3>
                {plan.subtitle && <p className="text-sm text-slate-500 mb-4">{plan.subtitle}</p>}
                <div className="mb-5">
                  <span className="text-4xl font-extrabold text-emerald-700">{plan.price}</span>
                  {plan.originalPrice && <span className="text-base text-slate-400 line-through ml-2">{plan.originalPrice}</span>}
                </div>
                {featureList.length > 0 && (
                  <ul className="space-y-2.5 mb-6 flex-1">
                    {featureList.map((f, fi) => (
                      <li key={fi} className="flex items-start gap-2 text-sm text-slate-700" style={st.body}>
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{typeof f === 'string' ? f : f.label || f.text}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <a
                  href={plan.href || '#checkout-form'}
                  className={`mt-auto w-full inline-flex items-center justify-center py-3 rounded-xl font-bold text-sm transition-colors ${featured ? 'bg-emerald-700 hover:bg-emerald-800 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-900'}`}
                  style={featured ? st.accent : undefined}
                >
                  {plan.ctaText || 'Order Now'}
                </a>
              </div>
            )
          })}
        </div>
      )}
    </SectionShell>
  )
}
