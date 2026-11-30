// src/components/landing/CustomSection.jsx — admin-created blocks (text / image / banner)
import SectionShell from './SectionShell'
import SmartLink from '../common/SmartLink'
import { resolveSectionStyle } from '../../utils/siteStyle'

const IMAGE_WIDTH = {
  narrow: 'max-w-2xl',
  normal: 'max-w-4xl',
  wide: 'max-w-6xl',
  full: 'max-w-none',
}

function Heading({ section, st, light = false }) {
  return (
    <div className="space-y-2" style={st.head}>
      {section.eyebrow && (
        <span
          className={`text-xs font-bold uppercase tracking-widest ${light ? 'text-emerald-300' : 'text-emerald-700'}`}
          style={st.eyebrow}
        >
          {section.eyebrow}
        </span>
      )}
      {section.title && (
        <h2
          className={`text-2xl sm:text-3xl font-extrabold ${light ? 'text-white' : 'text-slate-900'}`}
          style={st.title}
        >
          {section.title}
        </h2>
      )}
      {section.subtitle && (
        <p className={`text-sm sm:text-base ${light ? 'text-emerald-100/90' : 'text-slate-600'}`} style={st.subtitle}>
          {section.subtitle}
        </p>
      )}
    </div>
  )
}

export default function CustomSection({ section }) {
  const st = resolveSectionStyle(section.style)
  const hasButton = section.buttonText && section.buttonHref
  const align = section.style?.align || 'center'
  const alignClass = align === 'left' ? 'items-start text-left' : align === 'right' ? 'items-end text-right' : 'items-center text-center'

  if (section.type === 'image') {
    if (!section.image) return null
    const img = (
      <img
        src={section.image}
        alt={section.imageAlt || section.title || ''}
        loading="lazy"
        className="w-full h-auto rounded-2xl"
      />
    )
    return (
      <SectionShell id={section.id} st={st} className="py-10" innerClassName="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={`mx-auto ${IMAGE_WIDTH[section.imageWidth] || IMAGE_WIDTH.normal} space-y-4`}>
          {(section.eyebrow || section.title) && <Heading section={{ ...section, subtitle: '' }} st={st} />}
          {section.buttonHref ? <SmartLink href={section.buttonHref} className="block">{img}</SmartLink> : img}
          {section.subtitle && (
            <p className="text-sm text-slate-500 text-center" style={st.subtitle}>{section.subtitle}</p>
          )}
        </div>
      </SectionShell>
    )
  }

  if (section.type === 'banner') {
    return (
      <SectionShell
        id={section.id}
        st={st}
        className="py-16 bg-gradient-to-r from-emerald-800 to-emerald-950 text-white"
        innerClassName="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className={`flex flex-col gap-5 ${alignClass}`}>
          <Heading section={section} st={st} light />
          {section.body && (
            <p className="text-sm sm:text-base text-emerald-50/90 whitespace-pre-line leading-relaxed" style={st.body}>
              {section.body}
            </p>
          )}
          {hasButton && (
            <SmartLink
              href={section.buttonHref}
              className="inline-flex items-center justify-center px-7 py-3.5 rounded-xl bg-white text-emerald-900 hover:bg-emerald-50 font-bold text-sm shadow-lg transition-colors"
              style={st.accent.backgroundColor ? { backgroundColor: st.accent.backgroundColor, color: '#fff' } : undefined}
            >
              {section.buttonText}
            </SmartLink>
          )}
        </div>
      </SectionShell>
    )
  }

  // text block (optionally with an image beside it)
  const copy = (
    <div className={`flex flex-col gap-4 ${section.image ? '' : alignClass}`}>
      <Heading section={section} st={st} />
      {section.body && (
        <p className="text-slate-600 whitespace-pre-line leading-relaxed" style={st.body}>
          {section.body}
        </p>
      )}
      {hasButton && (
        <div>
          <SmartLink
            href={section.buttonHref}
            className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-sm transition-colors"
            style={st.accent}
          >
            {section.buttonText}
          </SmartLink>
        </div>
      )}
    </div>
  )

  return (
    <SectionShell id={section.id} st={st} className="py-16 bg-white" innerClassName="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      {section.image ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-center">
          <div className={section.imagePosition === 'left' ? 'md:order-2' : ''}>{copy}</div>
          <div className={section.imagePosition === 'left' ? 'md:order-1' : ''}>
            <img
              src={section.image}
              alt={section.imageAlt || section.title || ''}
              loading="lazy"
              className="w-full h-auto rounded-2xl shadow-lg"
            />
          </div>
        </div>
      ) : (
        <div className="max-w-3xl mx-auto">{copy}</div>
      )}
    </SectionShell>
  )
}
