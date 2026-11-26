// src/components/layout/Header.jsx — Single-Product Storefront Navigation
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Leaf, Menu, X, Truck, ShoppingBag, Phone } from 'lucide-react'
import { useStore } from '../../context/StoreContext'

export default function Header() {
  const { settings } = useStore()
  const [mobileOpen, setMobileOpen] = useState(false)

  const storeName = settings?.storeName || 'NutrioLife Wellness'

  const navLinks = [
    { href: '/#benefits', label: 'Benefits' },
    { href: '/#ingredients', label: 'Ingredients' },
    { href: '/#offers', label: 'Offers' },
    { href: '/#reviews', label: 'Reviews' },
    { href: '/#faq', label: 'FAQ' },
  ]

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-emerald-100">
      {settings?.announcementText && (
        <div className="bg-emerald-900 text-emerald-50 text-xs font-medium py-1.5 px-4 text-center">
          {settings.announcementText}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="flex items-center gap-2.5 shrink-0 text-emerald-950 hover:text-emerald-700 transition-colors"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-700 text-white flex items-center justify-center shadow-sm">
              <Leaf className="h-5 w-5" />
            </div>
            <span className="font-bold text-lg tracking-tight">{storeName}</span>
          </Link>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-700">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="hover:text-emerald-700 transition-colors"
              >
                {item.label}
              </a>
            ))}
            <Link
              to="/track-order"
              className="inline-flex items-center gap-1.5 hover:text-emerald-700 transition-colors"
            >
              <Truck className="h-4 w-4" />
              Track Order
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            {settings?.storePhone && (
              <a
                href={`tel:${settings.storePhone}`}
                className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-3 py-2 rounded-lg transition-colors"
              >
                <Phone className="h-3.5 w-3.5" />
                <span>{settings.storePhone}</span>
              </a>
            )}

            <a
              href="/#checkout-form"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold shadow-sm transition-colors"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Order Now</span>
            </a>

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
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-emerald-50 hover:text-emerald-800"
              >
                {item.label}
              </a>
            ))}
            <Link
              to="/track-order"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-lg hover:bg-emerald-50 flex items-center gap-2"
            >
              <Truck className="h-4 w-4" />
              Track Order
            </Link>
          </div>
        )}
      </div>
    </header>
  )
}
