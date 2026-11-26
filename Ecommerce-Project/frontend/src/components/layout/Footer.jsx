// src/components/layout/Footer.jsx
import { Link } from 'react-router-dom'
import { ShoppingBag, Phone, Mail, MapPin } from 'lucide-react'
import { useStore } from '../../context/StoreContext'
import { storeConfig } from '../../config/storeConfig'
import { formatPrice } from '../../utils/formatters'

export default function Footer() {
  const { settings } = useStore()
  const storeName = settings?.storeName || storeConfig.appName

  return (
    <footer className="bg-gray-900 text-gray-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 text-white mb-3">
              <ShoppingBag className="h-5 w-5 text-primary-400" />
              <span className="font-bold text-lg">{storeName}</span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">{storeConfig.tagline}</p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Quick Links
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <a href="/#catalog" className="hover:text-white transition-colors">
                  All Products
                </a>
              </li>
              <li>
                <Link to="/cart" className="hover:text-white transition-colors">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="hover:text-white transition-colors">
                  Track Your Order
                </Link>
              </li>
            </ul>
          </div>

          {/* Store Contact & Delivery */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Contact & Delivery
            </h3>
            <ul className="space-y-2 text-sm text-gray-400">
              {settings?.storePhone && (
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-primary-400 shrink-0" />
                  <span>{settings.storePhone}</span>
                </li>
              )}
              {settings?.storeEmail && (
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-primary-400 shrink-0" />
                  <span>{settings.storeEmail}</span>
                </li>
              )}
              {settings?.storeAddress && (
                <li className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-primary-400 shrink-0" />
                  <span>{settings.storeAddress}</span>
                </li>
              )}
              {settings?.insideDhakaCharge !== null && (
                <li className="pt-1 text-xs text-gray-400">
                  Inside Dhaka: {formatPrice(settings.insideDhakaCharge, settings.currency)} | Outside
                  Dhaka: {formatPrice(settings.outsideDhakaCharge, settings.currency)}
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-10 pt-6 text-center text-xs text-gray-500">
          © {new Date().getFullYear()} {storeName}. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
