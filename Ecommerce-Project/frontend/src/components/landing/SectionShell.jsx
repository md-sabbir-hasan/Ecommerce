// src/components/landing/SectionShell.jsx — <section> wrapper that applies admin-configured style
export default function SectionShell({
  id,
  st,
  className = '',
  innerClassName = 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8',
  children,
}) {
  return (
    <section id={id} className={`relative ${className}`} style={st?.section}>
      {st?.overlay && (
        <div className="absolute inset-0 pointer-events-none" style={st.overlay} aria-hidden="true" />
      )}
      <div className={`relative ${innerClassName}`} style={st?.container}>
        {children}
      </div>
    </section>
  )
}
