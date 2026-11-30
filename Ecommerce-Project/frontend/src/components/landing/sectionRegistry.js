// src/components/landing/sectionRegistry.js
// Central trusted registry that maps section type strings to React components.
// NEVER execute generated code — components are pre-built, type-safe React modules.

import { lazy } from 'react'

// ── Eagerly-loaded (small, used on every page load) ───────────────────────────
import SectionHero from './sections/SectionHero'
import SectionHeroSplit from './sections/SectionHeroSplit'
import SectionHeroCentered from './sections/SectionHeroCentered'
import SectionHeroImageBg from './sections/SectionHeroImageBg'
import SectionBenefits from './sections/SectionBenefits'
import SectionFeatures from './sections/SectionFeatures'
import SectionReviews from './sections/SectionReviews'
import SectionFaq from './sections/SectionFaq'
import SectionOffer from './sections/SectionOffer'
import SectionProductShowcase from './sections/SectionProductShowcase'
import SectionText from './sections/SectionText'
import SectionBanner from './sections/SectionBanner'
import SectionCallToAction from './sections/SectionCallToAction'
import SectionTrustBadges from './sections/SectionTrustBadges'
import SectionTestimonials from './sections/SectionTestimonials'

// ── Lazily-loaded (optional sections) ────────────────────────────────────────
const SectionImageGallery = lazy(() => import('./sections/SectionImageGallery'))
const SectionImageText = lazy(() => import('./sections/SectionImageText'))
const SectionVideo = lazy(() => import('./sections/SectionVideo'))
const SectionComparison = lazy(() => import('./sections/SectionComparison'))
const SectionPricing = lazy(() => import('./sections/SectionPricing'))
const SectionStatistics = lazy(() => import('./sections/SectionStatistics'))
const SectionHowItWorks = lazy(() => import('./sections/SectionHowItWorks'))
const SectionCountdown = lazy(() => import('./sections/SectionCountdown'))
const SectionLogoCloud = lazy(() => import('./sections/SectionLogoCloud'))
const SectionCustomGrid = lazy(() => import('./sections/SectionCustomGrid'))

/**
 * The registry.
 * Key   = section type string (what comes in sectionOrder / sections[].type)
 * Value = { Component, label, description, supportsCheckoutCta }
 *
 * Only types listed here can ever be rendered; unknown types fail safely.
 */
const SECTION_REGISTRY = {
  // ── v1 built-in sections (ID = type, rendered by HomePage for backward compat) ──
  'hero':                { Component: SectionHero,          label: 'Hero (Classic)',           description: 'Split layout with product gallery' },
  'hero-split':          { Component: SectionHeroSplit,     label: 'Hero Split',               description: 'Two-column hero with image right/left' },
  'hero-centered':       { Component: SectionHeroCentered,  label: 'Hero Centered',            description: 'Centered hero with large headline' },
  'hero-image-background': { Component: SectionHeroImageBg, label: 'Hero Full Background',    description: 'Full-width image background hero' },
  'benefits':            { Component: SectionBenefits,      label: 'Benefits',                 description: 'Icon cards highlighting key advantages' },
  'features':            { Component: SectionFeatures,      label: 'Features',                 description: 'Feature cards with optional images' },
  'reviews':             { Component: SectionReviews,       label: 'Customer Reviews',         description: 'Star-rated customer testimonials' },
  'testimonials':        { Component: SectionTestimonials,  label: 'Testimonials',             description: 'Quote-style testimonials with avatars' },
  'faq':                 { Component: SectionFaq,           label: 'FAQ',                      description: 'Accordion-style frequently asked questions' },
  'offer':               { Component: SectionOffer,         label: 'Offer / Packages',         description: 'Variant-driven offer section with checkout CTA', supportsCheckoutCta: true },
  'product-showcase':    { Component: SectionProductShowcase, label: 'Product Showcase',       description: 'Product details, ingredients, usage steps' },
  'text':                { Component: SectionText,          label: 'Text Block',               description: 'Heading, paragraph, optional image' },
  'banner':              { Component: SectionBanner,        label: 'Banner',                   description: 'Bold banner with background color/image' },
  'call-to-action':      { Component: SectionCallToAction,  label: 'Call to Action',           description: 'Conversion-focused CTA with button', supportsCheckoutCta: true },
  'trust-badges':        { Component: SectionTrustBadges,   label: 'Trust Badges',             description: 'Guarantees, certifications, delivery promises' },
  'image-gallery':       { Component: SectionImageGallery,  label: 'Image Gallery',            description: 'Grid or masonry of images' },
  'image-text':          { Component: SectionImageText,     label: 'Image + Text',             description: 'Image beside text, alternating layout' },
  'video':               { Component: SectionVideo,         label: 'Video',                    description: 'Embedded YouTube/Vimeo or hosted video' },
  'comparison':          { Component: SectionComparison,    label: 'Comparison Table',         description: 'Side-by-side feature comparison' },
  'pricing':             { Component: SectionPricing,       label: 'Pricing Plans',            description: 'Tiered pricing cards', supportsCheckoutCta: true },
  'statistics':          { Component: SectionStatistics,    label: 'Statistics / Numbers',     description: 'Key metrics with large numbers' },
  'how-it-works':        { Component: SectionHowItWorks,    label: 'How It Works',             description: 'Numbered steps or process flow' },
  'countdown':           { Component: SectionCountdown,     label: 'Countdown Timer',          description: 'Urgency timer with CTA', supportsCheckoutCta: true },
  'logo-cloud':          { Component: SectionLogoCloud,     label: 'Logo Cloud',               description: 'Partner / press / certification logos' },
  'custom-grid':         { Component: SectionCustomGrid,    label: 'Custom Grid',              description: 'Flexible grid of content cards' },
}

export default SECTION_REGISTRY

/** Safe component lookup — returns null for unknown types. */
export function getSectionComponent(type) {
  return SECTION_REGISTRY[type]?.Component || null
}

/** Returns registry metadata without the Component (safe to serialize). */
export function getSectionMeta(type) {
  const entry = SECTION_REGISTRY[type]
  if (!entry) return null
  const { Component: _c, ...meta } = entry
  return meta
}

/** All registered types in declaration order. */
export const ALL_SECTION_TYPES = Object.keys(SECTION_REGISTRY)
