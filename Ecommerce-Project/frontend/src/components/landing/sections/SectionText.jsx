// src/components/landing/sections/SectionText.jsx
import SectionShell from '../SectionShell'
import { resolveSectionStyle } from '../../../utils/siteStyle'
import { ButtonGroup } from '../sectionTokens.jsx'

export default function SectionText({ section }) {
  const c = section.content || {}
  const st = resolveSectionStyle(section.style)
  const align = section.style?.align || 'left'
  const alignClass = align === 'center' ? 'items-center text-center' : align === 'right' ? 'items-end text-right' : 'items-start text-left'
  const hasImage = !!c.image

  const copy = (
    <div className={`flex flex-col gap-4 ${hasImage ? '' : alignClass}`}>
      {c.eyebrow && <span className="text-xs font-bold uppercase tracking-widest text-emerald-700" style={st.eyebrow}>{c.eyebrow}</span>}
      {c.title && <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900" style={st.title}>{c.title}</h2>}
      {c.subtitle && <p className="text-sm sm:text-base text-slate-600" style={st.subtitle}>{c.subtitle}</p>}
      {c.body && <p className="text-slate-600 whitespace-pre-line leading-relaxed" style={st.body}>{c.body}</p>}
      <ButtonGroup buttons={c.buttons} />
    </div>
  )

  return (
    <SectionShell id={section.id} st={st} className="py-16 bg-white" innerClassName="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      {hasImage ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-center">
          <div className={c.imagePosition === 'left' ? 'md:order-2' : ''}>{copy}</div>
          <div className={c.imagePosition === 'left' ? 'md:order-1' : ''}>
            <img src={c.image} alt={c.imageAlt || c.title || ''} loading="lazy" className="w-full h-auto rounded-2xl shadow-lg" />
          </div>
        </div>
      ) : (
        <div className="max-w-3xl mx-auto">{copy}</div>
      )}
    </SectionShell>
  )
}
