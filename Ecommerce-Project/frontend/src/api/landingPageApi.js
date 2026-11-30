// src/api/landingPageApi.js
import api from './axios'

// The header, footer and landing page all need the same data. Share one in-flight
// request for a few seconds so the storefront does not call the API twice.
let cached = null
let cachedAt = 0
const TTL_MS = 5000

export const getPublicLandingPage = (config = {}) => {
  const now = Date.now()
  if (cached && now - cachedAt < TTL_MS && !config.force) return cached
  cachedAt = now
  cached = api.get('/landing-page', config).catch((err) => {
    cached = null
    throw err
  })
  return cached
}
