// src/context/CartContext.jsx
import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { getProductBySlug } from '../api/productApi'

const CART_STORAGE_KEY = 'ecommerce_cart_v1'

const CartContext = createContext(null)

function loadStoredCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadStoredCart)
  const [revalidating, setRevalidating] = useState(false)
  const [revalidationNotices, setRevalidationNotices] = useState([])

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Ignore storage quota errors
    }
  }, [items])

  const addItem = useCallback((product, variant = null, quantity = 1) => {
    const qty = Math.max(1, Number(quantity) || 1)
    const unitPrice = Math.max(
      0,
      Number(product.effectivePrice ?? product.price) + (variant ? Number(variant.priceDiff || 0) : 0)
    )
    const regularPrice = Math.max(
      0,
      Number(product.price) + (variant ? Number(variant.priceDiff || 0) : 0)
    )
    const availableStock = variant ? Number(variant.stock) : Number(product.stock)
    const primaryImage =
      product.images?.find((img) => img.isPrimary)?.url || product.images?.[0]?.url || ''

    setItems((prev) => {
      const idx = prev.findIndex(
        (i) => i.productId === product.id && (i.variantId || null) === (variant?.id || null)
      )
      if (idx > -1) {
        const next = [...prev]
        const clampedQty = Math.min(availableStock, next[idx].quantity + qty)
        next[idx] = {
          ...next[idx],
          quantity: Math.max(1, clampedQty),
          unitPrice,
          regularPrice,
          stock: availableStock,
          unavailable: false,
        }
        return next
      }

      return [
        ...prev,
        {
          productId: product.id,
          slug: product.slug,
          name: product.name,
          image: primaryImage,
          variantId: variant?.id || null,
          variantLabel: variant ? `${variant.name}: ${variant.value}` : null,
          unitPrice,
          regularPrice,
          quantity: Math.min(availableStock, qty),
          stock: availableStock,
          unavailable: false,
        },
      ]
    })
  }, [])

  const updateQuantity = useCallback((productId, variantId, newQty) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.productId === productId && (item.variantId || null) === (variantId || null)) {
          const max = Math.max(1, Number(item.stock) || 1)
          const clamped = Math.max(1, Math.min(max, Number(newQty) || 1))
          return { ...item, quantity: clamped }
        }
        return item
      })
    )
  }, [])

  const removeItem = useCallback((productId, variantId) => {
    setItems((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && (item.variantId || null) === (variantId || null))
      )
    )
  }, [])

  const clearCart = useCallback(() => {
    setItems([])
    setRevalidationNotices([])
  }, [])

  const revalidateCart = useCallback(async () => {
    const current = loadStoredCart()
    if (current.length === 0) {
      setRevalidationNotices([])
      return { valid: true, items: [] }
    }

    setRevalidating(true)
    const notices = []

    try {
      const uniqueSlugs = [...new Set(current.map((i) => i.slug).filter(Boolean))]
      const productMap = new Map()

      await Promise.all(
        uniqueSlugs.map(async (slug) => {
          try {
            const res = await getProductBySlug(slug)
            if (res.data?.data) productMap.set(slug, res.data.data)
          } catch {
            productMap.set(slug, null)
          }
        })
      )

      let hasUnavailable = false
      const updated = current.map((item) => {
        const fresh = productMap.get(item.slug)
        if (!fresh || !fresh.isActive) {
          hasUnavailable = true
          notices.push(`"${item.name}" is no longer available.`)
          return { ...item, stock: 0, unavailable: true }
        }

        let variant = null
        if (item.variantId) {
          variant = fresh.variants?.find((v) => v.id === item.variantId && v.isActive)
          if (!variant) {
            hasUnavailable = true
            notices.push(`Selected option for "${fresh.name}" is no longer available.`)
            return { ...item, stock: 0, unavailable: true }
          }
        } else if (fresh.variants?.length > 0) {
          hasUnavailable = true
          notices.push(`Please re-select a variant for "${fresh.name}".`)
          return { ...item, stock: 0, unavailable: true }
        }

        const freshStock = variant ? Number(variant.stock) : Number(fresh.stock)
        const freshUnitPrice = Math.max(
          0,
          Number(fresh.effectivePrice ?? fresh.price) + (variant ? Number(variant.priceDiff || 0) : 0)
        )
        const freshRegularPrice = Math.max(
          0,
          Number(fresh.price) + (variant ? Number(variant.priceDiff || 0) : 0)
        )

        if (freshUnitPrice !== item.unitPrice) {
          notices.push(`Price for "${fresh.name}" updated to reflect current store pricing.`)
        }

        if (freshStock <= 0) {
          hasUnavailable = true
          notices.push(`"${fresh.name}" is currently out of stock.`)
          return {
            ...item,
            name: fresh.name,
            unitPrice: freshUnitPrice,
            regularPrice: freshRegularPrice,
            stock: 0,
            unavailable: true,
          }
        }

        let nextQty = item.quantity
        if (nextQty > freshStock) {
          nextQty = freshStock
          notices.push(`Quantity for "${fresh.name}" adjusted to available stock (${freshStock}).`)
        }

        return {
          ...item,
          name: fresh.name,
          unitPrice: freshUnitPrice,
          regularPrice: freshRegularPrice,
          stock: freshStock,
          quantity: nextQty,
          unavailable: false,
        }
      })

      setItems(updated)
      setRevalidationNotices(notices)
      return { valid: !hasUnavailable, items: updated, notices }
    } finally {
      setRevalidating(false)
    }
  }, [])

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0)
  const subtotal = items.reduce((sum, i) => sum + (i.unavailable ? 0 : i.unitPrice * i.quantity), 0)
  const hasUnavailableItems = items.some((i) => i.unavailable || i.stock <= 0)

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        subtotal,
        hasUnavailableItems,
        revalidating,
        revalidationNotices,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        revalidateCart,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}
