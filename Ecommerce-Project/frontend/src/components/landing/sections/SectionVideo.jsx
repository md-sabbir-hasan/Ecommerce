// src/components/landing/sections/SectionVideo.jsx (lazy)
// SAFE: Only allows YouTube and Vimeo embeds. No dangerouslySetInnerHTML.
import SectionShell from '../SectionShell'
import { resolveSectionStyle } from '../../../utils/siteStyle'
import { SectionHead } from '../sectionTokens.jsx'

const YOUTUBE_RE = /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
const VIMEO_RE = /vimeo\.com\/(\d+)/

function safeEmbedUrl(url) {
  if (!url || typeof url !== 'string') return null
  const yt = url.match(YOUTUBE_RE)
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0&modestbranding=1`
  const vm = url.match(VIMEO_RE)
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`
  return null
}

export default function SectionVideo({ section }) {
  const c = section.content || {}
  const st = resolveSectionStyle(section.style)
  const embedUrl = safeEmbedUrl(c.videoUrl)

  return (
    <SectionShell id={section.id} st={st} className="py-16 bg-slate-50" innerClassName="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <SectionHead eyebrow={c.eyebrow} title={c.title} subtitle={c.subtitle} st={st} />
      <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-900 shadow-2xl">
        {embedUrl ? (
          <iframe
            src={embedUrl}
            title={c.title || 'Video'}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 w-full h-full"
            loading="lazy"
          />
        ) : c.videoThumbnail ? (
          <img src={c.videoThumbnail} alt={c.title || 'Video preview'} className="w-full h-full object-cover" />
        ) : (
          <div className="flex items-center justify-center h-full text-slate-400 text-sm p-6 text-center">
            {c.videoUrl ? 'Only YouTube and Vimeo videos are supported.' : 'No video URL provided.'}
          </div>
        )}
      </div>
    </SectionShell>
  )
}
