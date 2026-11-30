// src/components/landing/sections/SectionLogoCloud.jsx (lazy)
import SectionShell from '../SectionShell'
import { resolveSectionStyle } from '../../../utils/siteStyle'
import { SectionHead, colsClass } from '../sectionTokens.jsx'

export default function SectionLogoCloud({ section }) {
  const c = section.content || {}
  const st = resolveSectionStyle(section.style)
  const images = Array.isArray(c.images) ? c.images : Array.isArray(c.items) ? c.items : []

  return (
    <SectionShell id={section.id} st={st} className="py-12 bg-white border-y border-slate-100" innerClassName="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <SectionHead eyebrow={c.eyebrow} title={c.title} subtitle={c.subtitle} st={st} className={c.title ? 'text-center max-w-2xl mx-auto mb-8' : 'hidden'} />
      {images.length > 0 && (
        <div className={`grid ${colsClass(c.columns, 6)} gap-6 items-center`}>
          {images.map((img, i) => (
            <div key={i} className="flex items-center justify-center p-3">
              <img
                src={img.url || img.image || img}
                alt={img.alt || img.title || ''}
                loading="lazy"
                className="max-h-12 w-auto grayscale hover:grayscale-0 transition-all duration-300 opacity-60 hover:opacity-100"
              />
            </div>
          ))}
        </div>
      )}
    </SectionShell>
  )
}
