// src/components/layout/Footer.jsx — configurable from admin → Landing Page → Footer
import { Leaf, Phone, Mail, MapPin, ShieldCheck } from 'lucide-react'
import { useStore } from '../../context/StoreContext'
import { storeConfig } from '../../config/storeConfig'
import { formatPrice } from '../../utils/formatters'
import SmartLink from '../common/SmartLink'
import { DEFAULT_FOOTER_LINKS, resolveSectionStyle } from '../../utils/siteStyle'

const SOCIAL_LABELS = {
  facebook: 'Facebook',
  instagram: 'Instagram',
  youtube: 'YouTube',
  tiktok: 'TikTok',
  whatsapp: 'WhatsApp',
  messenger: 'Messenger',
  telegram: 'Telegram',
  twitter: 'X / Twitter',
  linkedin: 'LinkedIn',
}

export default function Footer({ footerConfig }) {
  const { settings } = useStore()
  const storeName = settings?.storeName || storeConfig.appName
  const currentYear = new Date().getFullYear()
  const st = resolveSectionStyle(footerConfig?.style)

  const description =
    footerConfig?.description ||
    'Authentic natural wellness delivered directly across Bangladesh with hassle-free Cash on Delivery.'
  const badgeText = footerConfig?.badgeText ?? '100% Cash on Delivery Available'
  const phone = footerConfig?.phone || settings?.storePhone
  const email = footerConfig?.email || settings?.storeEmail
  const address = footerConfig?.address || settings?.storeAddress
  const copyrightText =
    footerConfig?.copyrightText || `© ${currentYear} ${storeName}. All rights reserved.`

  // Links: before the admin saves the footer we show the original list
  const links = (Array.isArray(footerConfig?.links) && footerConfig.links.length > 0
    ? footerConfig.links
    : DEFAULT_FOOTER_LINKS
  ).filter((l) => l.visible !== false)
  const social = Array.isArray(footerConfig?.social) ? footerConfig.social : []
  const showCharges = footerConfig?.showDeliveryCharges !== false
  const logoName = footerConfig?.logoText || storeName

  return (
    <footer className="bg-emerald-950 text-emerald-100 mt-auto relative" style={st.section}>
      {st.overlay && <div className="absolute inset-0 pointer-events-none" style={st.overlay} aria-hidden="true" />}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12" style={st.container}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 text-white mb-3" style={st.title}>
              {footerConfig?.logoImage ? (
                <img src={footerConfig.logoImage} alt={logoName} className="h-9 w-auto object-contain" />
              ) : (
                <Leaf className="h-5 w-5 text-emerald-400" />
              )}
              <span className="font-bold text-lg">{logoName}</span>
            </div>
            <p className="text-sm text-emerald-200/80 leading-relaxed" style={st.body}>{description}</p>
            {badgeText && (
              <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 bg-emerald-900/60 px-3 py-1.5 rounded-full">
                <ShieldCheck className="h-4 w-4" />
                {badgeText}
              </div>
            )}
            {social.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {social.map((s) => (
                  <SmartLink
                    key={s.id || s.url}
                    href={s.url}
                    className="text-xs font-semibold px-3 py-1.5 rounded-full border border-emerald-700 text-emerald-100 hover:bg-emerald-800 transition-colors"
                  >
                    {SOCIAL_LABELS[s.platform] || s.platform}
                  </SmartLink>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              {footerConfig?.quickLinksTitle || 'Quick Links'}
            </h3>
            <ul className="space-y-2 text-sm text-emerald-200/80" style={st.body}>
              {links.map((l) => (
                <li key={l.id || l.href + l.label}>
                  <SmartLink href={l.href} className="hover:text-white transition-colors">
                    {l.label}
                  </SmartLink>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              {footerConfig?.supportTitle || 'Customer Support'}
            </h3>
            <ul className="space-y-2 text-sm text-emerald-200/80" style={st.body}>
              {phone && (
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-emerald-400 shrink-0" />
                  <a href={`tel:${phone}`} className="hover:text-white">
                    {phone}
                  </a>
                </li>
              )}
              {email && (
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>{email}</span>
                </li>
              )}
              {address && (
                <li className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>{address}</span>
                </li>
              )}
              {showCharges && settings?.insideDhakaCharge !== null && (
                <li className="pt-1 text-xs text-emerald-300/80">
                  Inside Dhaka: {formatPrice(settings.insideDhakaCharge, settings.currency)} • Outside
                  Dhaka: {formatPrice(settings.outsideDhakaCharge, settings.currency)}
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="border-t border-emerald-900 mt-10 pt-6 text-center text-xs text-emerald-300/60">
          {copyrightText}
        </div>
      </div>
    </footer>
  )
}
