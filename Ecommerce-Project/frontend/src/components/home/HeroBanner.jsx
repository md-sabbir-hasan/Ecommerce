// src/components/home/HeroBanner.jsx
import { Link } from 'react-router-dom'
import { ArrowRight, Truck } from 'lucide-react'
import { storeConfig } from '../../config/storeConfig'

export default function HeroBanner() {
  const { hero } = storeConfig

  return (
    <section className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-50 text-primary-700 text-xs sm:text-sm font-semibold mb-5">
            <Truck className="h-4 w-4" />
            <span>{hero.badge}</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold text-gray-900 tracking-tight leading-tight mb-5">
            {hero.title}{' '}
            <span className="text-primary-600">{hero.highlight}</span>
          </h1>
          <p className="text-base sm:text-lg text-gray-600 leading-relaxed mb-8 max-w-2xl">
            {hero.subtitle}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#catalog"
              className="btn-primary inline-flex items-center gap-2 px-6 py-3 text-sm sm:text-base"
            >
              {hero.primaryCta}
              <ArrowRight className="h-4 w-4" />
            </a>
            <Link
              to="/track-order"
              className="btn-secondary inline-flex items-center gap-2 px-6 py-3 text-sm sm:text-base"
            >
              {hero.secondaryCta}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
