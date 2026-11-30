// src/context/StoreContext.jsx
import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { getPublicSettings } from '../api/settingsApi'
import { getPublicLandingPage } from '../api/landingPageApi'
import { storeConfig } from '../config/storeConfig'

export const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const [settings, setSettings] = useState({
    storeName: storeConfig.appName,
    storePhone: null,
    storeEmail: null,
    storeAddress: null,
    whatsappNumber: null,
    announcementText: null,
    insideDhakaCharge: null,
    outsideDhakaCharge: null,
    freeDeliveryMinOrder: null,
    currency: 'BDT',
    gtmId: null,
    ga4MeasurementId: null,
    fbPixelId: null,
  })
  const [settingsLoading, setSettingsLoading] = useState(true)
  const [settingsError, setSettingsError] = useState(null)

  // Site-wide design config (theme, header, footer, checkout texts) managed from the admin Landing Page CMS
  const [siteConfig, setSiteConfig] = useState({})
  const [footerSection, setFooterSection] = useState(null)

  // Live preview: the admin editor embeds the storefront in an iframe (?preview=1) and posts the
  // unsaved landing page data to it. Only same-origin messages are accepted and nothing is saved.
  const isPreview =
    typeof window !== 'undefined' &&
    window.self !== window.top &&
    new URLSearchParams(window.location.search).get('preview') === '1'
  const [preview, setPreview] = useState(null)

  const refreshSettings = useCallback(async () => {
    try {
      const res = await getPublicSettings()
      if (res.data?.data) {
        setSettings(res.data.data)
        setSettingsError(null)
      }
    } catch {
      setSettingsError('Unable to load store delivery settings')
    } finally {
      setSettingsLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshSettings()
  }, [refreshSettings])

  useEffect(() => {
    // The admin panel has its own look; only the storefront needs the design config
    if (window.location.pathname.startsWith('/admin')) return
    getPublicLandingPage()
      .then((res) => {
        const data = res.data?.data
        setSiteConfig(data?.siteConfig || {})
        setFooterSection(data?.footerSection || null)
      })
      .catch(() => {
        /* storefront falls back to the built-in design */
      })
  }, [])

  useEffect(() => {
    if (!isPreview) return undefined

    const scrollToTarget = (id, tries = 0) => {
      if (id === 'top') return window.scrollTo({ top: 0, behavior: 'smooth' })
      if (id === 'bottom') return window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })
      const el = document.getElementById(id)
      if (el) return el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      if (tries < 10) setTimeout(() => scrollToTarget(id, tries + 1), 150)
      return undefined
    }

    const onMessage = (event) => {
      if (event.origin !== window.location.origin) return
      const msg = event.data
      if (!msg || typeof msg !== 'object') return
      if (msg.type === 'landing-preview' && msg.payload && typeof msg.payload === 'object') {
        setPreview(msg.payload)
      }
      if (msg.type === 'landing-preview-scroll' && typeof msg.id === 'string') {
        scrollToTarget(msg.id)
      }
    }

    window.addEventListener('message', onMessage)
    window.parent.postMessage({ type: 'landing-preview-ready' }, window.location.origin)
    return () => window.removeEventListener('message', onMessage)
  }, [isPreview])

  return (
    <StoreContext.Provider
      value={{
        settings,
        settingsLoading,
        settingsError,
        refreshSettings,
        siteConfig: preview ? preview.siteConfig || {} : siteConfig,
        footerSection: preview ? preview.footerSection || null : footerSection,
        isPreview,
        previewLanding: preview,
      }}
    >
      {children}
    </StoreContext.Provider>
  )
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
