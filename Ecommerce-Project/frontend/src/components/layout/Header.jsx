// src/components/layout/Header.jsx
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShoppingBag, ShoppingCart, Search, Menu, X, Truck } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { useStore } from '../../context/StoreContext'

export default function Header() {
  const { totalItems } = useCart()
  const { settings } = useStore()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const navigate = useNavigate()

  const storeName = settings?.storeName || 'E-commerce Store'

  function handleSearch(e) {
    e.preventDefault()
    const q = searchQuery.trim()
    setMobileOpen(false)
    navigate(q ? `/?search=${encodeURIComponent(q)}#catalog` : '/#catalog')
  }

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <Link
            to="/"
            className="flex items-center gap-2.5 shrink-0 text-gray-900 hover:text-primary-600 transition-colors"
          >
            <div className="w-9 h-9 rounded-lg bg-primary-600 text-white flex items-center justify-center">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <span className="font-bold text-lg tracking-tight">{storeName}</span>
          </Link>

          {/* Desktop Search */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-4">
            <div className="relative w-full">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
                className="w-full pl-4 pr-10 py-2 text-sm border border-gray-300 rounded-lg bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              <button
                type="submit"
                aria-label="Submit search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary-600 cursor-pointer"
              >
                <Search className="h-4 w-4" />
              </button>
            </div>
          </form>

          {/* Desktop Nav + Cart */}
          <div className="flex items-center gap-2 sm:gap-5">
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-700">
              <Link to="/" className="hover:text-primary-600 transition-colors">
                Home
              </Link>
              <a href="/#catalog" className="hover:text-primary-600 transition-colors">
                Products
              </a>
              <Link
                to="/track-order"
                className="inline-flex items-center gap-1.5 hover:text-primary-600 transition-colors"
              >
                <Truck className="h-4 w-4" />
                Track Order
              </Link>
            </nav>

            <Link
              to="/cart"
              aria-label={`Shopping cart with ${totalItems} items`}
              className="relative inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800 text-sm font-semibold transition-colors"
            >
              <ShoppingCart className="h-5 w-5 text-primary-600" />
              <span className="hidden sm:inline">Cart</span>
              {totalItems > 0 && (
                <span className="inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1.5 text-xs font-bold text-white bg-primary-600 rounded-full">
                  {totalItems}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 cursor-pointer"
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden py-4 border-t border-gray-100 space-y-3">
            <form onSubmit={handleSearch} className="relative">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
                className="w-full pl-4 pr-10 py-2 text-sm border border-gray-300 rounded-lg bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <button
                type="submit"
                aria-label="Submit search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary-600"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>
            <nav className="flex flex-col gap-1 text-sm font-medium text-gray-700">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-gray-50"
              >
                Home
              </Link>
              <a
                href="/#catalog"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-gray-50"
              >
                Products
              </a>
              <Link
                to="/track-order"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-gray-50 flex items-center gap-2"
              >
                <Truck className="h-4 w-4" />
                Track Order
              </Link>
              <Link
                to="/cart"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-gray-50"
              >
                Cart ({totalItems})
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}
