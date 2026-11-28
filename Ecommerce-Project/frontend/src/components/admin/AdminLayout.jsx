// src/components/admin/AdminLayout.jsx — Responsive Admin Dashboard Shell
import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  ShoppingBag,
  PhoneCall,
  Package,
  Users,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  ShieldCheck,
  ChevronRight,
  LayoutTemplate,
  UserCog,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useStore } from '../../context/StoreContext'

const ADMIN_ONLY = ['ADMIN']
const ALL_ROLES  = ['ADMIN', 'STAFF']

const NAV_ITEMS = [
  { to: '/admin/dashboard',         label: 'Dashboard',         icon: LayoutDashboard, end: true, roles: ADMIN_ONLY },
  { to: '/admin/orders',            label: 'Orders',            icon: ShoppingBag,                roles: ALL_ROLES  },
  { to: '/admin/incomplete-orders', label: 'Incomplete Orders', icon: PhoneCall,                  roles: ADMIN_ONLY },
  { to: '/admin/products',          label: 'Products & Offers', icon: Package,                    roles: ADMIN_ONLY },
  { to: '/admin/landing-page',      label: 'Landing Page',      icon: LayoutTemplate,             roles: ADMIN_ONLY },
  { to: '/admin/customers',         label: 'Customers',         icon: Users,                      roles: ADMIN_ONLY },
  { to: '/admin/staff',             label: 'Staff',             icon: UserCog,                    roles: ADMIN_ONLY },
  { to: '/admin/settings',          label: 'Store Settings',    icon: Settings,                   roles: ADMIN_ONLY },
]

function getPageTitle(pathname) {
  for (const item of [...NAV_ITEMS].reverse()) {
    if (pathname === item.to || (!item.end && pathname.startsWith(item.to + '/'))) {
      return item.label
    }
  }
  return 'Dashboard'
}

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user, logout }  = useAuth()
  const { settings }      = useStore()
  const navigate          = useNavigate()
  const location          = useLocation()
  const pageTitle         = getPageTitle(location.pathname)

  async function handleLogout() {
    await logout()
    // Replace so the browser back-button can't return to an authenticated page
    window.location.replace('/admin/login')
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">

      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 z-40 lg:hidden no-print"
          onClick={() => setSidebarOpen(false)}
          aria-hidden
        />
      )}

      {/* ── Sidebar ─────────────────────────────────────────────────────── */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-100
          flex flex-col transition-transform duration-200 ease-in-out no-print
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Logo */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800 shrink-0">
          <Link to={user?.role === 'STAFF' ? '/admin/orders' : '/admin/dashboard'} className="flex items-center gap-2.5 font-bold text-white min-w-0">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0">
              <ShieldCheck className="h-4.5 w-4.5" />
            </div>
            <div className="leading-tight min-w-0">
              <div className="text-sm font-bold truncate max-w-[138px]">
                {settings?.storeName || 'Store Admin'}
              </div>
              <div className="text-[11px] font-medium text-emerald-400">
                {user?.role === 'STAFF' ? 'Staff Console' : 'Admin Console'}
              </div>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto" aria-label="Admin navigation">
          {NAV_ITEMS.filter((item) => item.roles.includes(user?.role)).map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        {/* Footer — user info + links */}
        <div className="p-3 border-t border-slate-800 space-y-2 shrink-0">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between px-3.5 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <span>Open Storefront</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>

          <div className="px-3.5 py-2.5 rounded-lg bg-slate-800/70 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">{user?.name || 'Admin'}</p>
              <p className="text-[10px] text-emerald-400 font-medium">{user?.role}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              className="p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer transition-colors"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* ── Main area ─────────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Top header */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 no-print">
          <div className="flex items-center gap-3">
            {/* Mobile hamburger */}
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Breadcrumb */}
            <div className="flex items-center gap-1.5 text-sm text-slate-500">
              <span className="hidden sm:inline">{user?.role === 'STAFF' ? 'Staff' : 'Admin'}</span>
              <ChevronRight className="h-3.5 w-3.5 hidden sm:inline text-slate-300" />
              <span className="font-semibold text-slate-800">{pageTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/admin/orders"
              className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors hidden sm:inline-flex items-center gap-1"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Orders
            </Link>

            {/* User chip */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
              <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold text-[10px]">
                {(user?.name || 'A')[0].toUpperCase()}
              </div>
              <span className="font-medium text-slate-700 max-w-[100px] truncate">{user?.name}</span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
