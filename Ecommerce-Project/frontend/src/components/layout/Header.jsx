// src/components/layout/Header.jsx — Storefront navigation (configurable from admin → Landing Page → Header)
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Leaf, Menu, X, Truck, ShoppingBag, Phone } from 'lucide-react'
import { useStore } from '../../context/StoreContext'
import SmartLink from '../common/SmartLink'
import { DEFAULT_NAV, WEIGHTS, fluidSize } from '../../utils/siteStyle'

export default function Header() {
  const { settings, siteConfig } = useStore()
  const [mobileOpen, setMobileOpen] = useState(false)

  const cfg = siteConfig?.header || null
  if (cfg && cfg.visible === false) return null

  const storeName = settings?.storeName || 'NutrioLife Wellness'
  const displayName = cfg?.logoText || storeName

  // Before the admin ever saves the header we show the original links
  const navLinks = (cfg ? cfg.nav || [] : DEFAULT_NAV).filter((l) => l.visible !== false)

  const sticky = cfg?.sticky !== false
  const barStyle = {
    ...(cfg?.bgColor ? { backgroundColor: cfg.bgColor } : {}),
    ...(cfg?.textColor ? { color: cfg.textColor } : {}),
  }
  const navStyle = {
    ...(cfg?.navSize ? { fontSize: fluidSize(cfg.navSize) } : {}),
    ...(cfg?.navWeight && WEIGHTS[cfg.navWeight] ? { fontWeight: WEIGHTS[cfg.navWeight] } : {}),
  }

  const ann = cfg?.announcement
  const annVisible = ann?.visible !== false
  const annText = ann?.text || settings?.announcementText
  const annStyle = {
    ...(ann?.bgColor ? { backgroundColor: ann.bgColor } : {}),
    ...(ann?.textColor ? { color: ann.textColor } : {}),
    ...(ann?.size ? { fontSize: `${ann.size}px` } : {}),
  }

  const cta = cfg?.cta
  const showCta = cta ? cta.visible !== false : true
  const ctaStyle = {
    ...(cta?.bgColor ? { backgroundColor: cta.bgColor } : {}),
    ...(cta?.textColor ? { color: cta.textColor } : {}),
  }

  const showTrack = cfg ? cfg.showTrackOrder !== false : true
  const trackLabel = cfg?.trackOrderLabel || 'Track Order'
  const showPhone = cfg ? cfg.showPhone !== false : true
  const logoType = cfg?.logoType || 'icon'
  const showName = cfg?.showStoreName !== false

  const logo = (
    <>
      {logoType === 'image' && cfg?.logoImage ? (
        <img
          src={cfg.logoImage}
          alt={displayName}
          style={{ height: `${cfg.logoHeight || 36}px` }}
          className="w-auto object-contain"
        />
      ) : (
        logoType !== 'text' && (
          <div className="w-9 h-9 rounded-xl bg-emerald-700 text-white flex items-center justify-center shadow-sm">
            <Leaf className="h-5 w-5" />
          </div>
        )
      )}
      {(logoType !== 'image' || showName) && (
        <span className="font-bold text-lg tracking-tight">{displayName}</span>
      )}
    </>
  )

  return (
    <header
      className={`${sticky ? 'sticky top-0' : 'relative'} z-40 bg-white/95 backdrop-blur border-b border-emerald-100`}
      style={barStyle}
    >
      {annVisible && annText && (
        <div
          className="bg-emerald-900 text-emerald-50 text-xs font-medium py-1.5 px-4 text-center"
          style={annStyle}
        >
          {ann?.href ? (
            <SmartLink href={ann.href} className="hover:underline">
              {annText}
            </SmartLink>
          ) : (
            annText
          )}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-4" style={cfg?.height ? { height: `${cfg.height}px` } : undefined}>
          <Link
            to="/"
            className="flex items-center gap-2.5 shrink-0 text-emerald-950 hover:text-emerald-700 transition-colors"
            style={cfg?.textColor ? { color: cfg.textColor } : undefined}
          >
            {logo}
          </Link>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-700" style={{ ...navStyle, ...(cfg?.textColor ? { color: cfg.textColor } : {}) }}>
            {navLinks.map((item) => (
              <SmartLink key={item.id || item.href + item.label} href={item.href} className="hover:text-emerald-700 transition-colors">
                {item.label}
              </SmartLink>
            ))}
            {showTrack && (
              <Link to="/track-order" className="inline-flex items-center gap-1.5 hover:text-emerald-700 transition-colors">
                <Truck className="h-4 w-4" />
                {trackLabel}
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-2.5">
            {showPhone && settings?.storePhone && (
              <a
                href={`tel:${settings.storePhone}`}
                className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-3 py-2 rounded-lg transition-colors"
              >
                <Phone className="h-3.5 w-3.5" />
                <span>{settings.storePhone}</span>
              </a>
            )}

            {showCta && (
              <SmartLink
                href={cta?.href || '/#checkout-form'}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold shadow-sm transition-colors"
                style={ctaStyle}
              >
                <ShoppingBag className="h-4 w-4" />
                <span>{cta?.text || 'Order Now'}</span>
              </SmartLink>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden py-3 border-t border-slate-100 flex flex-col gap-1 text-sm font-medium text-slate-700">
            {navLinks.map((item) => (
              <SmartLink
                key={item.id || item.href + item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-emerald-50 hover:text-emerald-800"
              >
                {item.label}
              </SmartLink>
            ))}
            {showTrack && (
              <Link
                to="/track-order"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-emerald-50 flex items-center gap-2"
              >
                <Truck className="h-4 w-4" />
                {trackLabel}
              </Link>
            )}
          </div>
        )}
      </div>
    </header>
  )
}
