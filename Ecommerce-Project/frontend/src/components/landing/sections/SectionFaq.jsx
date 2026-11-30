// src/components/landing/sections/SectionFaq.jsx
import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import SectionShell from '../SectionShell'
import { resolveSectionStyle } from '../../../utils/siteStyle'
import { SectionHead } from '../sectionTokens.jsx'

export default function SectionFaq({ section }) {
  const c = section.content || {}
  const st = resolveSectionStyle(section.style)
  const items = Array.isArray(c.items) ? c.items : []
  const [openIdx, setOpenIdx] = useState(0)

  return (
    <SectionShell id={section.id} st={st} className="py-16 bg-white border-t border-slate-100" innerClassName="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
      <SectionHead eyebrow={c.eyebrow} title={c.title} subtitle={c.subtitle} st={st} />
      {items.length > 0 && (
        <div className="space-y-3">
          {items.map((faq, idx) => {
            const isOpen = openIdx === idx
            return (
              <div key={faq.id || idx} className={`rounded-2xl border border-slate-200 overflow-hidden bg-slate-50/50 ${st.cardClass}`} style={st.card}>
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-slate-900 text-sm sm:text-base cursor-pointer"
                >
                  <span>{faq.question || faq.title}</span>
                  <ChevronDown className={`h-5 w-5 text-slate-500 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed whitespace-pre-line" style={st.body}>
                    {faq.answer || faq.body}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </SectionShell>
  )
}
