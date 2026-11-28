// src/components/layout/StoreLayout.jsx
import Header from './Header'
import Footer from './Footer'

export default function StoreLayout({ children, footerConfig }) {
  const showFooter = footerConfig ? footerConfig.visible !== false : true
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      <main className="flex-1">{children}</main>
      {showFooter && <Footer footerConfig={footerConfig} />}
    </div>
  )
}
