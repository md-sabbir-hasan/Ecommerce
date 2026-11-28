// src/utils/formatters.js

export function formatPrice(amount, currency = 'BDT') {
  const num = Number(amount || 0)
  const formatted = num.toLocaleString('en-BD', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })
  return currency === 'BDT' ? `৳${formatted}` : `${currency} ${formatted}`
}

export function formatDate(isoString) {
  if (!isoString) return ''
  return new Date(isoString).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function normalizeBdPhone(rawPhone) {
  if (typeof rawPhone !== 'string') return ''
  let digits = rawPhone.replace(/[\s\-()]/g, '')
  if (digits.startsWith('+880')) {
    digits = '0' + digits.slice(4)
  } else if (digits.startsWith('880')) {
    digits = '0' + digits.slice(3)
  }
  return digits
}

export function isValidBdPhone(rawPhone) {
  return /^01[3-9]\d{8}$/.test(normalizeBdPhone(rawPhone))
}

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const status = error?.response?.status
  const data = error?.response?.data
  if (status === 429) {
    const retryAfter = error?.response?.headers?.['retry-after']
    const baseMsg = data?.message || 'Too many requests.'
    return retryAfter
      ? `${baseMsg} Please wait ${retryAfter} seconds and try again.`
      : `${baseMsg} Please wait a moment before trying again.`
  }
  if (data?.errors && Array.isArray(data.errors) && data.errors.length > 0) {
    return data.errors.map((e) => e.message).join('. ')
  }
  if (data?.message) return data.message
  if (error?.message) return error.message
  return fallback
}
