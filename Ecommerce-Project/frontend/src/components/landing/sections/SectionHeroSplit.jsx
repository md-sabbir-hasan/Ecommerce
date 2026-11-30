// src/components/landing/sections/SectionHeroSplit.jsx
import SectionShell from '../SectionShell'
import { resolveSectionStyle } from '../../../utils/siteStyle'
import { SectionHead, ButtonGroup } from '../sectionTokens.jsx'

export default function SectionHeroSplit({ section }) {
  const c = section.content || {}
  const st = resolveSectionStyle(section.style)
  const imgLeft = c.imagePosition === 'left'

  return (
    <SectionShell
      id={section.id}
      st={st}
      className="py-14 sm:py-20 bg-white"
      innerClassName="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
        <div className={`space-y-6 ${imgLeft ? 'lg:order-2' : ''}`}>
          {c.badge && (
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold tracking-wide">
              {c.badge}
            </span>
          )}
          <SectionHead eyebrow={c.eyebrow} title={c.title} subtitle={c.subtitle} st={st} className="text-left" />
          {c.body && (
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed whitespace-pre-line" style={st.body}>{c.body}</p>
          )}
          <ButtonGroup buttons={c.buttons} />
        </div>
        {c.image && (
          <div className={imgLeft ? 'lg:order-1' : ''}>
            <img
              src={c.image}
              alt={c.imageAlt || c.title || ''}
              loading="lazy"
              className="w-full h-auto rounded-3xl shadow-xl object-cover"
            />
          </div>
        )}
      </div>
    </SectionShell>
  )
}
