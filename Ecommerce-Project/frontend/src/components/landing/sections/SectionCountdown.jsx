// src/components/landing/sections/SectionCountdown.jsx (lazy)
import { useState, useEffect } from 'react'
import SectionShell from '../SectionShell'
import { resolveSectionStyle } from '../../../utils/siteStyle'
import { ButtonGroup } from '../sectionTokens.jsx'

function getTimeLeft(target) {
  if (!target) return null
  const diff = new Date(target).getTime() - Date.now()
  if (Number.isNaN(diff) || diff <= 0) return null
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
    seconds: Math.floor((diff % 60000) / 1000),
  }
}

function TimeBox({ value, label }) {
  return (
    <div className="flex flex-col items-center bg-white/10 backdrop-blur-sm rounded-2xl px-5 py-4 min-w-[72px]">
      <span className="text-4xl sm:text-5xl font-extrabold tabular-nums">{String(value).padStart(2, '0')}</span>
      <span className="text-xs font-semibold uppercase tracking-widest mt-1 opacity-80">{label}</span>
    </div>
  )
}

export default function SectionCountdown({ section }) {
  const c = section.content || {}
  const st = resolveSectionStyle(section.style)
  const [timeLeft, setTimeLeft] = useState(() => getTimeLeft(c.countdownTarget))

  useEffect(() => {
    setTimeLeft(getTimeLeft(c.countdownTarget))
    if (!c.countdownTarget) return
    const id = setInterval(() => setTimeLeft(getTimeLeft(c.countdownTarget)), 1000)
    return () => clearInterval(id)
  }, [c.countdownTarget])

  return (
    <SectionShell id={section.id} st={st} className="py-16 bg-emerald-800 text-white" innerClassName="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
      <div className="space-y-8">
        {c.eyebrow && <p className="text-xs font-bold uppercase tracking-widest text-emerald-300" style={st.eyebrow}>{c.eyebrow}</p>}
        {c.title && <h2 className="text-3xl sm:text-4xl font-extrabold text-white" style={st.title}>{c.title}</h2>}
        {c.subtitle && <p className="text-emerald-100/80" style={st.subtitle}>{c.subtitle}</p>}
        {timeLeft === null ? (
          <p className="text-xl font-bold text-emerald-300">{c.expiredText || 'This offer has ended.'}</p>
        ) : (
          <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
            <TimeBox value={timeLeft.days} label="Days" />
            <TimeBox value={timeLeft.hours} label="Hours" />
            <TimeBox value={timeLeft.minutes} label="Min" />
            <TimeBox value={timeLeft.seconds} label="Sec" />
          </div>
        )}
        <div className="flex justify-center">
          <ButtonGroup
            buttons={c.buttons?.length ? c.buttons : [{ text: 'Claim Offer Now', href: '#checkout-form', variant: 'secondary' }]}
            className="justify-center"
          />
        </div>
      </div>
    </SectionShell>
  )
}
