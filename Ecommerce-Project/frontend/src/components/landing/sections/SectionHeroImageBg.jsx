// src/components/landing/sections/SectionHeroImageBg.jsx
import SectionShell from '../SectionShell'
import { resolveSectionStyle } from '../../../utils/siteStyle'
import { ButtonGroup } from '../sectionTokens.jsx'

export default function SectionHeroImageBg({ section }) {
  const c = section.content || {}
  const st = resolveSectionStyle(section.style)

  return (
    <SectionShell
      id={section.id}
      st={st}
      className="py-24 sm:py-36 bg-slate-900 text-white"
      innerClassName="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10"
    >
      <div className="space-y-6">
        {c.eyebrow && (
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-300" style={st.eyebrow}>{c.eyebrow}</p>
        )}
        {c.title && (
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-[1.1] tracking-tight" style={st.title}>
            {c.title}
          </h1>
        )}
        {c.subtitle && (
          <p className="text-lg sm:text-xl text-white/80 max-w-2xl mx-auto leading-relaxed" style={st.subtitle}>{c.subtitle}</p>
        )}
        {c.body && (
          <p className="text-sm sm:text-base text-white/70 max-w-xl mx-auto leading-relaxed whitespace-pre-line" style={st.body}>{c.body}</p>
        )}
        <div className="flex justify-center">
          <ButtonGroup buttons={c.buttons} className="justify-center" />
        </div>
      </div>
    </SectionShell>
  )
}
