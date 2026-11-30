// src/components/landing/SectionRenderer.jsx
// Central trusted section renderer. Dispatches section objects through SECTION_REGISTRY.
// Handles visibility, responsive visibility classes, and unknown types safely.
import { Suspense } from 'react'
import SECTION_REGISTRY from './sectionRegistry'

export default function SectionRenderer({ section, context = {} }) {
  if (!section || section.visible === false) return null

  const entry = SECTION_REGISTRY[section.type]
  if (!entry) {
    if (import.meta.env.DEV) {
      console.warn(`[SectionRenderer] Unknown section type: "${section.type}" (id: "${section.id}")`)
    }
    return null
  }

  const { Component } = entry
  const r = section.responsive || {}
  let responsiveClass = ''
  if (r.hideOnMobile && r.hideOnDesktop) return null
  if (r.hideOnMobile) responsiveClass = 'hidden md:block'
  else if (r.hideOnDesktop) responsiveClass = 'md:hidden'

  const rendered = (
    <Suspense fallback={null}>
      <Component section={section} {...context} />
    </Suspense>
  )

  return responsiveClass ? <div className={responsiveClass}>{rendered}</div> : rendered
}
