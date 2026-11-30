// src/components/landing/sections/SectionProductShowcase.jsx
import { Award, Truck } from 'lucide-react'
import SectionShell from '../SectionShell'
import { resolveSectionStyle } from '../../../utils/siteStyle'
import { formatPrice } from '../../../utils/formatters'

export default function SectionProductShowcase({ section, product, currency = 'BDT' }) {
  const c = section.content || {}
  const st = resolveSectionStyle(section.style)
  const lc = product?.landingContent || {}
  const ingredients = Array.isArray(lc.ingredients) ? lc.ingredients : []
  const usageSteps = Array.isArray(lc.usageSteps) ? lc.usageSteps : []

  if (!product) return null

  return (
    <SectionShell id={section.id} st={st} className="py-16 bg-[#fafaf5] border-y border-emerald-100" innerClassName="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className={usageSteps.length > 0 ? 'lg:col-span-7 space-y-4' : 'lg:col-span-12 space-y-4 max-w-3xl'}>
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700" style={st.eyebrow}>{c.eyebrow || 'Product Details'}</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900" style={st.title}>{c.title || product.name}</h2>
          {c.subtitle && <p className="text-sm font-medium text-emerald-800" style={st.subtitle}>{c.subtitle}</p>}
          <p className="text-slate-600 leading-relaxed whitespace-pre-line" style={st.body}>{c.body || product.description || product.shortDescription}</p>
          <div className="flex flex-wrap items-baseline gap-3 pt-1">
            <span className="text-2xl font-extrabold text-emerald-800">{formatPrice(product.effectivePrice ?? product.price, currency)}</span>
            {product.discountPrice && Number(product.discountPrice) < Number(product.price) && (
              <span className="text-base text-slate-400 line-through">{formatPrice(product.price, currency)}</span>
            )}
          </div>
          <div className="flex flex-wrap gap-4 pt-2 text-sm font-medium text-emerald-900">
            <span className="inline-flex items-center gap-1.5"><Award className="h-4 w-4 text-emerald-700" />Authentic Sealed Pack</span>
            <span className="inline-flex items-center gap-1.5"><Truck className="h-4 w-4 text-emerald-700" />Nationwide Delivery</span>
          </div>
        </div>
        {usageSteps.length > 0 && (
          <div className="lg:col-span-5 bg-white rounded-3xl border border-emerald-200 p-6 sm:p-8 space-y-5 shadow-sm">
            <h3 className="text-lg font-extrabold text-slate-900">{c.usageTitle || 'How to Use Daily'}</h3>
            <div className="space-y-4">
              {usageSteps.map((u, i) => (
                <div key={i} className="flex items-start gap-4">
                  <span className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-xs flex items-center justify-center shrink-0">{u.step || `0${i + 1}`}</span>
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{u.title}</p>
                    <p className="text-xs text-slate-600 mt-0.5">{u.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      {ingredients.length > 0 && (
        <div id="ingredients">
          <div className="text-center max-w-2xl mx-auto mb-8" style={st.head}>
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700" style={st.eyebrow}>{c.ingredientsEyebrow || 'Clean Botanical Formula'}</span>
            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">{c.ingredientsTitle || 'Key Natural Ingredients'}</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ingredients.map((ing, i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-200 p-6 flex items-start justify-between gap-4 hover:border-emerald-300 transition-colors">
                <div className="space-y-1.5">
                  <h4 className="font-bold text-slate-900 text-base">{ing.name}</h4>
                  <p className="text-sm text-slate-600">{ing.benefit}</p>
                </div>
                {ing.amount && <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold shrink-0">{ing.amount}</span>}
              </div>
            ))}
          </div>
        </div>
      )}
    </SectionShell>
  )
}
