// src/components/landing/sections/SectionHeroCentered.jsx
import SectionShell from '../SectionShell'
import { resolveSectionStyle } from '../../../utils/siteStyle'
import { ButtonGroup } from '../sectionTokens.jsx'

export default function SectionHeroCentered({ section }) {
  const c = section.content || {}
  const st = resolveSectionStyle(section.style)

  return (
    <SectionShell
      id={section.id}
      st={st}
      className="py-20 sm:py-28 bg-gradient-to-b from-emerald-50 to-white"
      innerClassName="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center"
    >
      <div className="space-y-6">
        {c.badge && (
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold tracking-wide">
            {c.badge}
          </span>
        )}
        {c.eyebrow && (
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700" style={st.eyebrow}>{c.eyebrow}</p>
        )}
        {c.title && (
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 leading-[1.1] tracking-tight" style={st.title}>
            {c.title}
          </h1>
        )}
        {c.subtitle && (
          <p className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed" style={st.subtitle}>{c.subtitle}</p>
        )}
        {c.body && (
          <p className="text-sm sm:text-base text-slate-500 max-w-xl mx-auto leading-relaxed whitespace-pre-line" style={st.body}>{c.body}</p>
        )}
        <div className="flex justify-center">
          <ButtonGroup buttons={c.buttons} className="justify-center" />
        </div>
        {c.image && (
          <div className="mt-10 max-w-3xl mx-auto">
            <img
              src={c.image}
              alt={c.imageAlt || c.title || ''}
              loading="lazy"
              className="w-full h-auto rounded-3xl shadow-2xl object-cover"
            />
          </div>
        )}
      </div>
    </SectionShell>
  )
}
