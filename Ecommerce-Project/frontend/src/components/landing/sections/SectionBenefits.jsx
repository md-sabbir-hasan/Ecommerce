// src/components/landing/sections/SectionBenefits.jsx
import { CheckCircle2, Zap, Heart, ShieldCheck, Moon, Star, Truck, Award, Leaf, Clock } from 'lucide-react'
import SectionShell from '../SectionShell'
import { resolveSectionStyle } from '../../../utils/siteStyle'
import { SectionHead, colsClass } from '../sectionTokens.jsx'

const BENEFIT_ICONS = {
  zap: Zap, heart: Heart, shield: ShieldCheck, moon: Moon, star: Star,
  truck: Truck, award: Award, leaf: Leaf, clock: Clock, check: CheckCircle2,
}

export default function SectionBenefits({ section }) {
  const c = section.content || {}
  const st = resolveSectionStyle(section.style)
  const items = Array.isArray(c.items) ? c.items : []

  return (
    <SectionShell id={section.id} st={st} className="py-16 bg-white" innerClassName="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <SectionHead eyebrow={c.eyebrow} title={c.title} subtitle={c.subtitle} st={st} />
      {items.length > 0 && (
        <div className={`grid ${colsClass(c.columns, 4)} gap-6`}>
          {items.map((b, i) => {
            const Icon = BENEFIT_ICONS[b.icon] || CheckCircle2
            return (
              <div
                key={b.id || i}
                className={`rounded-2xl border border-emerald-100 bg-emerald-50/40 p-6 space-y-3 hover:shadow-md transition-shadow ${st.cardClass}`}
                style={st.card}
              >
                {b.image ? (
                  <img src={b.image} alt={b.title || ''} loading="lazy" className="w-16 h-16 rounded-xl object-cover border border-emerald-100" />
                ) : (
                  <div className="w-11 h-11 rounded-xl bg-emerald-700 text-white flex items-center justify-center" style={st.accent}>
                    <Icon className="h-5 w-5" />
                  </div>
                )}
                <h3 className="font-bold text-slate-900 text-base" style={st.title}>{b.title}</h3>
                {(b.description || b.body) && (
                  <p className="text-sm text-slate-600 leading-relaxed" style={st.body}>{b.description || b.body}</p>
                )}
              </div>
            )
          })}
        </div>
      )}
    </SectionShell>
  )
}
