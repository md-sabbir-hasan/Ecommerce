// src/context/StoreContext.jsx
import { createContext, useContext, useEffect, useState } from 'react'
import { getPublicSettings } from '../api/settingsApi'
import { storeConfig } from '../config/storeConfig'

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const [settings, setSettings] = useState({
    storeName: storeConfig.appName,
    storePhone: null,
    storeEmail: null,
    storeAddress: null,
    insideDhakaCharge: null,
    outsideDhakaCharge: null,
    freeDeliveryMinOrder: null,
    currency: 'BDT',
  })
  const [settingsLoading, setSettingsLoading] = useState(true)
  const [settingsError, setSettingsError] = useState(null)

  useEffect(() => {
    let active = true
    getPublicSettings()
      .then((res) => {
        if (active && res.data?.data) {
          setSettings(res.data.data)
        }
      })
      .catch(() => {
        if (active) setSettingsError('Unable to load store delivery settings')
      })
      .finally(() => {
        if (active) setSettingsLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <StoreContext.Provider value={{ settings, settingsLoading, settingsError }}>
      {children}
    </StoreContext.Provider>
  )
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
