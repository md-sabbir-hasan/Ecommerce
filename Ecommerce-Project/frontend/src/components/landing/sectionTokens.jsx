// src/components/landing/sectionTokens.js
// Predefined safe design tokens for the section engine.
// Gemini uses these token names instead of arbitrary CSS to prevent injection.

/** Column grid classes — Tailwind-safe (complete class strings, no dynamic concat) */
export const GRID_COLS = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 md:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  5: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-5',
  6: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-6',
}
export const colsClass = (n, fallback = 3) => GRID_COLS[Number(n)] || GRID_COLS[fallback]

/** Button variant classes */
export const BTN = {
  primary:   'inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-md transition-colors',
  secondary: 'inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white border border-slate-300 hover:border-emerald-600 text-slate-800 font-semibold text-sm transition-colors',
  outline:   'inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border-2 border-emerald-700 text-emerald-700 hover:bg-emerald-50 font-bold text-sm transition-colors',
  ghost:     'inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-emerald-700 hover:bg-emerald-50 font-semibold text-sm transition-colors',
}

export const BTN_SM = {
  primary:   'inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs transition-colors',
  secondary: 'inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-white border border-slate-300 hover:border-emerald-500 text-slate-800 font-semibold text-xs transition-colors',
  outline:   'inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border-2 border-emerald-700 text-emerald-700 hover:bg-emerald-50 font-bold text-xs transition-colors',
  ghost:     'inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-emerald-700 hover:bg-emerald-50 font-semibold text-xs transition-colors',
}

export const BTN_LG = {
  primary:   'inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-base shadow-lg shadow-emerald-700/20 transition-all',
  secondary: 'inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl bg-white border border-slate-300 hover:border-emerald-600 text-slate-800 font-bold text-base transition-colors',
  outline:   'inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl border-2 border-emerald-700 text-emerald-700 hover:bg-emerald-50 font-extrabold text-base transition-colors',
  ghost:     'inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl text-emerald-700 hover:bg-emerald-50 font-bold text-base transition-colors',
}

export function btnClass(variant = 'primary', size = 'md') {
  if (size === 'sm') return BTN_SM[variant] || BTN_SM.primary
  if (size === 'lg') return BTN_LG[variant] || BTN_LG.primary
  return BTN[variant] || BTN.primary
}

/** Inner container widths */
export const CONTAINER = {
  narrow: 'max-w-3xl mx-auto px-4 sm:px-6 lg:px-8',
  normal: 'max-w-5xl mx-auto px-4 sm:px-6 lg:px-8',
  wide:   'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8',
  full:   'w-full px-4 sm:px-6 lg:px-8',
}
export const containerClass = (w) => CONTAINER[w] || CONTAINER.wide

/** Common heading group component */
export function SectionHead({ eyebrow, title, subtitle, st = {}, className = 'text-center max-w-2xl mx-auto mb-12' }) {
  if (!eyebrow && !title && !subtitle) return null
  return (
    <div className={className} style={st.head}>
      {eyebrow && (
        <span className="text-xs font-bold uppercase tracking-widest text-emerald-700" style={st.eyebrow}>
          {eyebrow}
        </span>
      )}
      {title && (
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2" style={st.title}>
          {title}
        </h2>
      )}
      {subtitle && (
        <p className="text-sm sm:text-base text-slate-600 mt-2" style={st.subtitle}>
          {subtitle}
        </p>
      )}
    </div>
  )
}

/** Safe star rating renderer */
export function Stars({ rating = 5, className = 'h-4 w-4' }) {
  const n = Math.min(5, Math.max(1, Math.round(Number(rating))))
  return (
    <div className="flex gap-0.5 text-amber-400">
      {Array.from({ length: n }).map((_, i) => (
        <svg key={i} className={`fill-current ${className}`} viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  )
}

/** Render a list of button objects safely */
export function ButtonGroup({ buttons = [], className = '' }) {
  if (!buttons?.length) return null
  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      {buttons.map((btn, i) => (
        <a key={btn.id || i} href={btn.href || '#checkout-form'} className={btnClass(btn.variant, btn.size)}>
          {btn.text || 'Order Now'}
        </a>
      ))}
    </div>
  )
}
