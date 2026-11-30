// src/components/landing/sections/SectionImageText.jsx (lazy)
import SectionShell from '../SectionShell'
import { resolveSectionStyle } from '../../../utils/siteStyle'
import { SectionHead, ButtonGroup } from '../sectionTokens.jsx'

export default function SectionImageText({ section }) {
  const c = section.content || {}
  const st = resolveSectionStyle(section.style)
  const imgLeft = c.imagePosition === 'left'

  return (
    <SectionShell id={section.id} st={st} className="py-16 bg-white" innerClassName="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16 items-center">
        <div className={imgLeft ? 'md:order-2' : ''}>
          <div className="space-y-5">
            <SectionHead eyebrow={c.eyebrow} title={c.title} subtitle={c.subtitle} st={st} className="text-left" />
            {c.body && <p className="text-slate-600 whitespace-pre-line leading-relaxed" style={st.body}>{c.body}</p>}
            <ButtonGroup buttons={c.buttons} />
          </div>
        </div>
        {c.image && (
          <div className={imgLeft ? 'md:order-1' : ''}>
            <img
              src={c.image}
              alt={c.imageAlt || c.title || ''}
              loading="lazy"
              className="w-full h-auto rounded-2xl shadow-lg object-cover"
            />
          </div>
        )}
      </div>
    </SectionShell>
  )
}
