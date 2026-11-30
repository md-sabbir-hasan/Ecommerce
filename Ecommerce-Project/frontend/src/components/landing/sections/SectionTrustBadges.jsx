// src/components/landing/sections/SectionTrustBadges.jsx
import { ShieldCheck, Truck, Award, Star, Leaf, Clock, Package, Heart } from 'lucide-react'
import SectionShell from '../SectionShell'
import { resolveSectionStyle } from '../../../utils/siteStyle'
import { SectionHead, colsClass } from '../sectionTokens.jsx'

const TRUST_ICONS = { shield: ShieldCheck, truck: Truck, award: Award, star: Star, leaf: Leaf, clock: Clock, package: Package, heart: Heart }

export default function SectionTrustBadges({ section }) {
  const c = section.content || {}
  const st = resolveSectionStyle(section.style)
  const items = Array.isArray(c.items) ? c.items : []

  return (
    <SectionShell id={section.id} st={st} className="py-12 bg-white border-y border-slate-100" innerClassName="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <SectionHead eyebrow={c.eyebrow} title={c.title} subtitle={c.subtitle} st={st} className={c.title ? 'text-center max-w-2xl mx-auto mb-10' : 'hidden'} />
      {items.length > 0 && (
        <div className={`grid ${colsClass(c.columns || items.length, 4)} gap-4 sm:gap-6`}>
          {items.map((b, i) => {
            const Icon = TRUST_ICONS[b.icon]
            return (
              <div key={b.id || i} className={`rounded-2xl border border-slate-200 bg-slate-50/50 p-5 text-center space-y-2 ${st.cardClass}`} style={st.card}>
                {Icon && <Icon className="h-7 w-7 text-emerald-700 mx-auto" style={st.accent} />}
                <p className="font-bold text-slate-900 text-sm" style={st.title}>{b.title}</p>
                {b.subtitle && <p className="text-xs text-slate-500" style={st.body}>{b.subtitle}</p>}
              </div>
            )
          })}
        </div>
      )}
    </SectionShell>
  )
}
