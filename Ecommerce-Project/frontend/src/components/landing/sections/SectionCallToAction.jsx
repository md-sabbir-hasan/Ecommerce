// src/components/landing/sections/SectionCallToAction.jsx
import SectionShell from '../SectionShell'
import { resolveSectionStyle } from '../../../utils/siteStyle'
import { ButtonGroup } from '../sectionTokens.jsx'

export default function SectionCallToAction({ section }) {
  const c = section.content || {}
  const st = resolveSectionStyle(section.style)

  return (
    <SectionShell
      id={section.id}
      st={st}
      className="py-20 bg-emerald-700 text-white"
      innerClassName="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center"
    >
      <div className="space-y-6">
        {c.eyebrow && <p className="text-xs font-bold uppercase tracking-widest text-emerald-200" style={st.eyebrow}>{c.eyebrow}</p>}
        {c.title && <h2 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight" style={st.title}>{c.title}</h2>}
        {c.subtitle && <p className="text-lg text-emerald-100/90 leading-relaxed" style={st.subtitle}>{c.subtitle}</p>}
        {c.body && <p className="text-sm text-emerald-50/80 leading-relaxed whitespace-pre-line" style={st.body}>{c.body}</p>}
        <div className="flex justify-center">
          <ButtonGroup buttons={c.buttons?.length ? c.buttons : [{ text: 'Order Now — Cash on Delivery', href: '#checkout-form', variant: 'secondary' }]} className="justify-center" />
        </div>
      </div>
    </SectionShell>
  )
}
