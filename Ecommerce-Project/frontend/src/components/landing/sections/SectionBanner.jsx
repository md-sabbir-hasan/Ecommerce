// src/components/landing/sections/SectionBanner.jsx
import SectionShell from '../SectionShell'
import { resolveSectionStyle } from '../../../utils/siteStyle'
import { ButtonGroup } from '../sectionTokens.jsx'

export default function SectionBanner({ section }) {
  const c = section.content || {}
  const st = resolveSectionStyle(section.style)
  const align = section.style?.align || 'center'
  const alignClass = align === 'left' ? 'items-start text-left' : align === 'right' ? 'items-end text-right' : 'items-center text-center'

  return (
    <SectionShell
      id={section.id}
      st={st}
      className="py-16 bg-gradient-to-r from-emerald-800 to-emerald-950 text-white"
      innerClassName="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8"
    >
      <div className={`flex flex-col gap-5 ${alignClass}`}>
        {c.eyebrow && <span className="text-xs font-bold uppercase tracking-widest text-emerald-300" style={st.eyebrow}>{c.eyebrow}</span>}
        {c.title && <h2 className="text-2xl sm:text-3xl font-extrabold text-white" style={st.title}>{c.title}</h2>}
        {c.subtitle && <p className="text-sm sm:text-base text-emerald-100/90" style={st.subtitle}>{c.subtitle}</p>}
        {c.body && <p className="text-sm sm:text-base text-emerald-50/90 whitespace-pre-line leading-relaxed" style={st.body}>{c.body}</p>}
        <ButtonGroup buttons={c.buttons} />
      </div>
    </SectionShell>
  )
}
