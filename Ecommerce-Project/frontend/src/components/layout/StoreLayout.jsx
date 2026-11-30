// src/components/layout/StoreLayout.jsx — storefront shell: applies the admin theme to header, page and footer
import { useEffect, useMemo } from 'react'
import Header from './Header'
import Footer from './Footer'
import { useStore } from '../../context/StoreContext'
import { FONT_OPTIONS, themeToStyle } from '../../utils/siteStyle'

export default function StoreLayout({ children, footerConfig }) {
  const { siteConfig, footerSection } = useStore()
  const theme = siteConfig?.theme
  const footer = footerConfig || footerSection
  const showFooter = footer ? footer.visible !== false : true

  const style = useMemo(() => themeToStyle(theme), [theme])

  // Load the chosen Google font once
  useEffect(() => {
    const font = FONT_OPTIONS[theme?.fontFamily]
    if (!font) return undefined
    const id = `store-font-${theme.fontFamily}`
    if (document.getElementById(id)) return undefined
    const link = document.createElement('link')
    link.id = id
    link.rel = 'stylesheet'
    link.href = `https://fonts.googleapis.com/css2?family=${font.google}&display=swap`
    document.head.appendChild(link)
    return undefined
  }, [theme?.fontFamily])

  // Base font size scales every rem-based Tailwind size; restore when leaving the storefront
  useEffect(() => {
    const size = Number(theme?.baseFontSize)
    if (!size) return undefined
    const root = document.documentElement
    const previous = root.style.fontSize
    root.style.fontSize = `${size}px`
    return () => {
      root.style.fontSize = previous
    }
  }, [theme?.baseFontSize])

  return (
    <div className="min-h-screen flex flex-col bg-gray-50" style={style}>
      <Header />
      <main className="flex-1">{children}</main>
      {showFooter && <Footer footerConfig={footer} />}
    </div>
  )
}
