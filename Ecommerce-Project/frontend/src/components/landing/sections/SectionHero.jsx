// src/components/landing/sections/SectionHero.jsx
// v2 engine: type='hero' — classic hero section for the section registry
import SectionShell from '../SectionShell'
import { resolveSectionStyle } from '../../../utils/siteStyle'
import { SectionHead, ButtonGroup, colsClass } from '../sectionTokens.jsx'
import { ShieldCheck, Truck, Award, Star } from 'lucide-react'

const TRUST_ICONS = { shield: ShieldCheck, truck: Truck, award: Award, star: Star }

export default function SectionHero({ section, product }) {
  const c = section.content || {}
  const st = resolveSectionStyle(section.style)
  const trustItems = Array.isArray(c.items) ? c.items : []
  const hasImage = !!c.image

  return (
    <SectionShell
      id={section.id}
      st={st}
      className="py-10 sm:py-16 bg-gradient-to-b from-emerald-50/80 via-[#fafaf5] to-white"
      innerClassName="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
    >
      <div className={`grid grid-cols-1 ${hasImage ? 'lg:grid-cols-2' : ''} gap-10 items-center`}>
        <div className="space-y-6">
          {c.badge && (
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold tracking-wide">
              {c.badge}
            </span>
          )}
          <SectionHead eyebrow={c.eyebrow} title={c.title || product?.name} subtitle={c.subtitle} st={st} className="text-left" />
          {c.body && (
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed whitespace-pre-line" style={st.body}>{c.body}</p>
          )}
          <ButtonGroup buttons={c.buttons} />
          {trustItems.length > 0 && (
            <div className={`grid ${colsClass(trustItems.length <= 2 ? 2 : 4)} gap-3 pt-2`}>
              {trustItems.map((b, i) => {
                const Icon = TRUST_ICONS[b.icon]
                return (
                  <div key={i} className="rounded-xl bg-white/90 border border-slate-200 p-3 text-center">
                    {Icon && <Icon className="h-4 w-4 text-emerald-700 mx-auto mb-1" />}
                    <p className="text-xs font-bold text-emerald-900">{b.title}</p>
                    {b.subtitle && <p className="text-[11px] text-slate-500 mt-0.5">{b.subtitle}</p>}
                  </div>
                )
              })}
            </div>
          )}
        </div>
        {hasImage && (
          <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-xl border border-emerald-100">
            <img
              src={c.image}
              alt={c.imageAlt || c.title || product?.name || ''}
              className="w-full h-auto rounded-2xl object-cover"
              loading="eager"
            />
          </div>
        )}
      </div>
    </SectionShell>
  )
}
