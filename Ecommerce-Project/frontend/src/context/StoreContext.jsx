// src/context/StoreContext.jsx
import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { getPublicSettings } from '../api/settingsApi'
import { storeConfig } from '../config/storeConfig'

const StoreContext = createContext(null)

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

  return (
    <StoreContext.Provider value={{ settings, settingsLoading, settingsError, refreshSettings }}>
      {children}
    </StoreContext.Provider>
  )
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
