// src/components/landing/sections/SectionTestimonials.jsx
import SectionShell from '../SectionShell'
import { resolveSectionStyle } from '../../../utils/siteStyle'
import { SectionHead, Stars, colsClass } from '../sectionTokens.jsx'

export default function SectionTestimonials({ section }) {
  const c = section.content || {}
  const st = resolveSectionStyle(section.style)
  const items = Array.isArray(c.items) ? c.items : []

  return (
    <SectionShell id={section.id} st={st} className="py-16 bg-white" innerClassName="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <SectionHead eyebrow={c.eyebrow} title={c.title} subtitle={c.subtitle} st={st} />
      {items.length > 0 && (
        <div className={`grid ${colsClass(c.columns, 2)} gap-8`}>
          {items.map((t, i) => (
            <div key={t.id || i} className={`bg-slate-50 rounded-3xl p-8 space-y-5 border border-slate-100 ${st.cardClass}`} style={st.card}>
              <svg className="h-10 w-10 text-emerald-200" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
              </svg>
              {t.rating && <Stars rating={t.rating} />}
              <p className="text-base sm:text-lg text-slate-700 leading-relaxed italic" style={st.body}>
                &ldquo;{t.comment || t.quote || t.body}&rdquo;
              </p>
              <div className="flex items-center gap-4">
                {t.avatar && (
                  <img src={t.avatar} alt={t.name || ''} loading="lazy" className="w-12 h-12 rounded-full object-cover border border-slate-200" />
                )}
                <div>
                  <p className="font-bold text-slate-900">{t.name}</p>
                  {t.role && <p className="text-sm text-slate-500">{t.role}</p>}
                  {t.location && <p className="text-sm text-slate-500">{t.location}</p>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </SectionShell>
  )
}
