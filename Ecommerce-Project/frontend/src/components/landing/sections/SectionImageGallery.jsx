// src/components/landing/sections/SectionImageGallery.jsx (lazy)
import SectionShell from '../SectionShell'
import SmartLink from '../../common/SmartLink'
import { resolveSectionStyle } from '../../../utils/siteStyle'
import { SectionHead, colsClass } from '../sectionTokens.jsx'

export default function SectionImageGallery({ section }) {
  const c = section.content || {}
  const st = resolveSectionStyle(section.style)
  const images = Array.isArray(c.images) ? c.images : []

  return (
    <SectionShell id={section.id} st={st} className="py-16 bg-white" innerClassName="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <SectionHead eyebrow={c.eyebrow} title={c.title} subtitle={c.subtitle} st={st} />
      {images.length > 0 && (
        <div className={`grid ${colsClass(c.columns, 3)} gap-4`}>
          {images.map((img, i) => {
            const el = (
              <div className="overflow-hidden rounded-2xl bg-slate-100 group">
                <img
                  src={img.url || img}
                  alt={img.alt || img.caption || ''}
                  loading="lazy"
                  className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {img.caption && <p className="text-xs text-slate-500 text-center mt-2 px-2 pb-2">{img.caption}</p>}
              </div>
            )
            return (
              <div key={i}>
                {img.href ? <SmartLink href={img.href}>{el}</SmartLink> : el}
              </div>
            )
          })}
        </div>
      )}
    </SectionShell>
  )
}
