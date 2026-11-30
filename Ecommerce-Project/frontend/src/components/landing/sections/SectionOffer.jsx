// src/components/landing/sections/SectionOffer.jsx
// Renders the offer/packages section. Uses product variants from context.
import SectionShell from '../SectionShell'
import { resolveSectionStyle } from '../../../utils/siteStyle'
import { formatPrice } from '../../../utils/formatters'

export default function SectionOffer({ section, product, selectedVariant, handleSelectOffer, currency = 'BDT' }) {
  const c = section.content || {}
  const st = resolveSectionStyle(section.style)
  const variants = (product?.variants || []).filter((v) => v.isActive)

  return (
    <SectionShell id={section.id} st={st} className="py-16 bg-emerald-950 text-white" innerClassName="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {c.image && (
        <img src={c.image} alt={c.title || 'Offer'} loading="lazy" className="mx-auto mb-8 max-h-64 w-auto max-w-full rounded-2xl object-contain" />
      )}
      <div className="text-center max-w-2xl mx-auto mb-10 space-y-2" style={st.head}>
        {(c.badge || c.eyebrow) && (
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-300" style={st.eyebrow}>
            {c.badge || c.eyebrow}
          </span>
        )}
        <h2 className="text-2xl sm:text-3xl font-extrabold mt-2" style={st.title}>
          {c.title || 'Choose Your Package & Save More'}
        </h2>
        {(c.subtitle || c.body) && (
          <p className="text-sm text-emerald-100/80" style={st.subtitle}>{c.subtitle || c.body}</p>
        )}
        {c.discountText && (
          <div className="inline-block mt-2 px-4 py-1.5 rounded-full bg-amber-400 text-slate-950 text-xs font-extrabold">{c.discountText}</div>
        )}
      </div>
      {variants.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {variants.map((v, idx) => {
            const offerPrice = Math.max(0, Number(product.effectivePrice ?? product.price) + Number(v.priceDiff || 0))
            const isSelected = selectedVariant?.id === v.id
            const soldOut = Number(v.stock) <= 0
            return (
              <div
                key={v.id}
                className={`rounded-2xl p-6 border-2 flex flex-col justify-between transition-all ${
                  isSelected ? 'bg-white text-slate-900 border-emerald-400 shadow-2xl scale-[1.01]' : 'bg-emerald-900/60 text-white border-emerald-800 hover:border-emerald-500'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold uppercase px-2.5 py-1 rounded-full ${idx === 1 ? 'bg-amber-400 text-slate-950' : isSelected ? 'bg-emerald-100 text-emerald-800' : 'bg-emerald-800 text-emerald-100'}`}>
                      {idx === 1 ? 'Most Popular' : v.name}
                    </span>
                    <span className="text-xs opacity-75">{soldOut ? 'Out of stock' : `${v.stock} available`}</span>
                  </div>
                  <h3 className="text-xl font-extrabold">{v.value}</h3>
                  <div className="text-3xl font-extrabold text-emerald-500">{formatPrice(offerPrice, currency)}</div>
                </div>
                <button
                  type="button"
                  disabled={soldOut}
                  onClick={() => handleSelectOffer?.(v)}
                  className={`mt-6 w-full py-3 rounded-xl font-bold text-sm cursor-pointer transition-colors disabled:opacity-40 ${isSelected ? 'bg-emerald-700 hover:bg-emerald-800 text-white' : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'}`}
                >
                  {soldOut ? 'Out of Stock' : isSelected ? 'Selected — Order Below' : 'Select This Offer'}
                </button>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="text-center">
          <a href="#checkout-form" className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm transition-colors">
            {c.ctaText || c.buttons?.[0]?.text || 'Order Now'}
          </a>
        </div>
      )}
    </SectionShell>
  )
}
