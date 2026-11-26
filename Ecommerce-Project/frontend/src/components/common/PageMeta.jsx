// src/components/common/PageMeta.jsx
import { useEffect } from 'react'
import { useStore } from '../../context/StoreContext'

export default function PageMeta({ title, description }) {
  const { settings } = useStore()
  const storeName = settings?.storeName || 'E-commerce Store'

  useEffect(() => {
    document.title = title ? `${title} | ${storeName}` : storeName
    if (description) {
      let meta = document.querySelector('meta[name="description"]')
      if (!meta) {
        meta = document.createElement('meta')
        meta.name = 'description'
        document.head.appendChild(meta)
      }
      meta.content = description
    }
  }, [title, description, storeName])

  return null
}
