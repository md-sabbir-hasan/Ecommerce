// src/utils/siteStyle.js — Turns admin-configured theme / section style into CSS.
// Tailwind v4 reads every colour, radius and container width from CSS variables,
// so overriding those variables on a wrapper element re-themes the whole storefront.

export const FONT_OPTIONS = {
  inter: { label: 'Inter', family: "'Inter', system-ui, sans-serif", google: 'Inter:wght@400;500;600;700;800' },
  poppins: { label: 'Poppins', family: "'Poppins', system-ui, sans-serif", google: 'Poppins:wght@400;500;600;700;800' },
  roboto: { label: 'Roboto', family: "'Roboto', system-ui, sans-serif", google: 'Roboto:wght@400;500;700;900' },
  'hind-siliguri': { label: 'Hind Siliguri (Bangla)', family: "'Hind Siliguri', system-ui, sans-serif", google: 'Hind+Siliguri:wght@400;500;600;700' },
  'noto-sans-bengali': { label: 'Noto Sans Bengali (Bangla)', family: "'Noto Sans Bengali', system-ui, sans-serif", google: 'Noto+Sans+Bengali:wght@400;500;600;700;800' },
  'tiro-bangla': { label: 'Tiro Bangla (Bangla serif)', family: "'Tiro Bangla', Georgia, serif", google: 'Tiro+Bangla' },
  'playfair-display': { label: 'Playfair Display (serif)', family: "'Playfair Display', Georgia, serif", google: 'Playfair+Display:wght@400;600;700;800' },
}

export const WEIGHTS = {
  normal: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
  extrabold: 800,
  black: 900,
}

const WIDTHS = { narrow: '56rem', wide: '96rem', full: '100%' }

// ── Default content for header / footer (used until the admin saves their own) ──

export const DEFAULT_NAV = [
  { id: 'nav-1', label: 'Benefits', href: '/#benefits', visible: true },
  { id: 'nav-2', label: 'Ingredients', href: '/#ingredients', visible: true },
  { id: 'nav-3', label: 'Offers', href: '/#offers', visible: true },
  { id: 'nav-4', label: 'Reviews', href: '/#reviews', visible: true },
  { id: 'nav-5', label: 'FAQ', href: '/#faq', visible: true },
]

export const DEFAULT_FOOTER_LINKS = [
  { id: 'fl-1', label: 'Benefits & Usage', href: '/#benefits', visible: true },
  { id: 'fl-2', label: 'Key Ingredients', href: '/#ingredients', visible: true },
  { id: 'fl-3', label: 'Combo Offers', href: '/#offers', visible: true },
  { id: 'fl-4', label: 'Order Now', href: '/#checkout-form', visible: true },
  { id: 'fl-5', label: 'Track Your Order', href: '/track-order', visible: true },
]

export function newId(prefix = 'item') {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`
}

// ── Colour helpers ──

function hexToRgb(hex) {
  let h = String(hex || '').replace('#', '')
  if (h.length <= 4) h = h.split('').map((c) => c + c).join('')
  const n = parseInt(h.slice(0, 6), 16)
  if (Number.isNaN(n)) return null
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t))
const toHex = (rgb) => `#${rgb.map((v) => v.toString(16).padStart(2, '0')).join('')}`

/** Builds a Tailwind-like 50–950 palette where `base` is the 700 shade. */
export function buildPalette(base) {
  const c = hexToRgb(base)
  if (!c) return null
  const W = [255, 255, 255]
  const B = [0, 0, 0]
  return {
    50: toHex(mix(c, W, 0.95)),
    100: toHex(mix(c, W, 0.9)),
    200: toHex(mix(c, W, 0.8)),
    300: toHex(mix(c, W, 0.62)),
    400: toHex(mix(c, W, 0.42)),
    500: toHex(mix(c, W, 0.22)),
    600: toHex(mix(c, W, 0.1)),
    700: toHex(c),
    800: toHex(mix(c, B, 0.18)),
    900: toHex(mix(c, B, 0.36)),
    950: toHex(mix(c, B, 0.55)),
  }
}

const RADIUS_BASE = { md: 0.375, lg: 0.5, xl: 0.75, '2xl': 1, '3xl': 1.5 }
const RADIUS_FACTOR = { none: 0, sm: 0.5, md: 1, lg: 1.5, xl: 2, '2xl': 2.5, full: 3 }

/** CSS variables + base styles for the storefront wrapper. */
export function themeToStyle(theme = {}) {
  const t = theme || {}
  const vars = {}

  if (t.primaryColor) {
    const palette = buildPalette(t.primaryColor)
    if (palette) {
      Object.entries(palette).forEach(([shade, hex]) => {
        vars[`--color-emerald-${shade}`] = hex
      })
    }
  }
  if (t.primaryHoverColor) vars['--color-emerald-800'] = t.primaryHoverColor
  if (t.accentColor) {
    const a = buildPalette(t.accentColor)
    if (a) {
      vars['--color-amber-300'] = a[400]
      vars['--color-amber-400'] = t.accentColor
      vars['--color-amber-500'] = a[800]
    }
  }
  if (t.textColor) vars['--color-slate-900'] = t.textColor

  if (t.radius && RADIUS_FACTOR[t.radius] !== undefined && t.radius !== 'md') {
    const f = RADIUS_FACTOR[t.radius]
    Object.entries(RADIUS_BASE).forEach(([k, v]) => {
      vars[`--radius-${k}`] = `${(v * f).toFixed(3)}rem`
    })
  }

  if (t.containerWidth && t.containerWidth !== 'normal') {
    const w = WIDTHS[t.containerWidth]
    if (w) {
      vars['--container-7xl'] = w
      vars['--container-6xl'] = t.containerWidth === 'narrow' ? '52rem' : w
    }
  }

  const style = { ...vars }
  if (t.pageBgColor) style.backgroundColor = t.pageBgColor
  if (t.textColor) style.color = t.textColor
  if (t.fontFamily && FONT_OPTIONS[t.fontFamily]) style.fontFamily = FONT_OPTIONS[t.fontFamily].family
  return style
}

// ── Fluid font size: full size on desktop, scales down on mobile ──

export function fluidSize(px) {
  const n = Number(px)
  if (!n) return undefined
  if (n <= 18) return `${n}px`
  const lo = Math.max(16, Math.round(n * 0.6))
  return `clamp(${lo}px, calc(${lo}px + ${n - lo} * ((100vw - 360px) / 840)), ${n}px)`
}

const has = (v) => v !== undefined && v !== null && v !== ''

/**
 * Converts a section `style` object from the admin into ready-to-spread style props.
 * Everything is optional: a missing value keeps the original design.
 */
export function resolveSectionStyle(style) {
  const s = style || {}
  const section = {}
  const container = {}
  const head = {}
  const eyebrow = {}
  const title = {}
  const subtitle = {}
  const body = {}
  const card = {}
  const accent = {}

  if (s.bgColor) {
    section.backgroundColor = s.bgColor
    if (!s.bgImage) section.backgroundImage = 'none'
  }
  if (s.bgImage) {
    section.backgroundImage = `url("${s.bgImage}")`
    section.backgroundSize = 'cover'
    section.backgroundPosition = 'center'
  }
  if (s.textColor) section.color = s.textColor
  if (has(s.paddingY)) {
    const p = fluidSize(Math.max(Number(s.paddingY), 1)) || '0px'
    section.paddingTop = Number(s.paddingY) === 0 ? '0px' : p
    section.paddingBottom = section.paddingTop
  }

  if (s.maxWidth && s.maxWidth !== 'normal' && WIDTHS[s.maxWidth]) container.maxWidth = WIDTHS[s.maxWidth]

  if (s.align) {
    head.textAlign = s.align
    if (s.align === 'left') { head.marginLeft = '0'; head.marginRight = 'auto' }
    if (s.align === 'right') { head.marginLeft = 'auto'; head.marginRight = '0' }
    body.textAlign = s.align
  }

  if (s.accentColor) {
    eyebrow.color = s.accentColor
    accent.backgroundColor = s.accentColor
    accent.color = '#ffffff'
  }
  if (has(s.eyebrowSize)) eyebrow.fontSize = fluidSize(s.eyebrowSize)
  if (s.headingColor || s.textColor) title.color = s.headingColor || s.textColor
  if (has(s.titleSize)) title.fontSize = fluidSize(s.titleSize)
  if (s.titleWeight && WEIGHTS[s.titleWeight]) title.fontWeight = WEIGHTS[s.titleWeight]
  if (s.textColor) subtitle.color = s.textColor
  if (has(s.subtitleSize)) subtitle.fontSize = fluidSize(s.subtitleSize)
  if (s.cardTextColor || s.textColor) body.color = s.cardTextColor || s.textColor
  if (has(s.bodySize)) body.fontSize = fluidSize(s.bodySize)
  if (s.cardBgColor) card.backgroundColor = s.cardBgColor
  if (s.cardTextColor) card.color = s.cardTextColor

  const overlayPct = Number(s.bgOverlay) || 0
  return {
    section,
    container,
    head,
    eyebrow,
    title,
    subtitle,
    body,
    card,
    accent,
    cardClass: s.cardTextColor ? 'card-custom-text' : '',
    overlay: s.bgImage && overlayPct > 0 ? { backgroundColor: `rgba(0,0,0,${overlayPct / 100})` } : null,
  }
}

// Full class names on purpose: Tailwind only generates classes it can see as complete strings
const GRID_COLS = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 md:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
}

/** Responsive grid classes for 1–4 cards per row (falls back to the section's original layout). */
export function gridColsClass(columns, fallback) {
  const n = Number(columns)
  return GRID_COLS[n] || GRID_COLS[fallback]
}
