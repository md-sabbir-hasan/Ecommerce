// src/components/layout/Footer.jsx
import { Link } from 'react-router-dom'
import { Leaf, Phone, Mail, MapPin, ShieldCheck } from 'lucide-react'
import { useStore } from '../../context/StoreContext'
import { storeConfig } from '../../config/storeConfig'
import { formatPrice } from '../../utils/formatters'

export default function Footer() {
  const { settings } = useStore()
  const storeName = settings?.storeName || storeConfig.appName
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-emerald-950 text-emerald-100 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 text-white mb-3">
              <Leaf className="h-5 w-5 text-emerald-400" />
              <span className="font-bold text-lg">{storeName}</span>
            </div>
            <p className="text-sm text-emerald-200/80 leading-relaxed">
              Authentic natural wellness delivered directly across Bangladesh with hassle-free Cash on Delivery.
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 bg-emerald-900/60 px-3 py-1.5 rounded-full">
              <ShieldCheck className="h-4 w-4" />
              100% Cash on Delivery Available
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Quick Links
            </h3>
            <ul className="space-y-2 text-sm text-emerald-200/80">
              <li>
                <a href="/#benefits" className="hover:text-white transition-colors">
                  Benefits &amp; Usage
                </a>
              </li>
              <li>
                <a href="/#ingredients" className="hover:text-white transition-colors">
                  Key Ingredients
                </a>
              </li>
              <li>
                <a href="/#offers" className="hover:text-white transition-colors">
                  Combo Offers
                </a>
              </li>
              <li>
                <a href="/#checkout-form" className="hover:text-white transition-colors">
                  Order Now
                </a>
              </li>
              <li>
                <Link to="/track-order" className="hover:text-white transition-colors">
                  Track Your Order
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Customer Support
            </h3>
            <ul className="space-y-2 text-sm text-emerald-200/80">
              {settings?.storePhone && (
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-emerald-400 shrink-0" />
                  <a href={`tel:${settings.storePhone}`} className="hover:text-white">
                    {settings.storePhone}
                  </a>
                </li>
              )}
              {settings?.storeEmail && (
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>{settings.storeEmail}</span>
                </li>
              )}
              {settings?.storeAddress && (
                <li className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>{settings.storeAddress}</span>
                </li>
              )}
              {settings?.insideDhakaCharge !== null && (
                <li className="pt-1 text-xs text-emerald-300/80">
                  Inside Dhaka: {formatPrice(settings.insideDhakaCharge, settings.currency)} • Outside
                  Dhaka: {formatPrice(settings.outsideDhakaCharge, settings.currency)}
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="border-t border-emerald-900 mt-10 pt-6 text-center text-xs text-emerald-300/60">
          © {currentYear} {storeName}. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
