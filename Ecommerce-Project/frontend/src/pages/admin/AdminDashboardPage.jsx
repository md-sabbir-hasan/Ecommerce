// src/pages/admin/AdminDashboardPage.jsx — Statistics, Today's Orders & Sales Overview
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ShoppingBag,
  TrendingUp,
  Clock,
  PhoneCall,
  Users,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
} from 'lucide-react'
import { getDashboardOverview } from '../../api/adminApi'
import { useStore } from '../../context/StoreContext'
import PageMeta from '../../components/common/PageMeta'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import ErrorMessage from '../../components/common/ErrorMessage'
import AdminStatusBadge from '../../components/admin/AdminStatusBadge'
import { formatDate, formatPrice, getErrorMessage } from '../../utils/formatters'

export default function AdminDashboardPage() {
  const { settings } = useStore()
  const currency = settings?.currency || 'BDT'

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchOverview = useCallback(() => {
    setLoading(true)
    setError(null)
    getDashboardOverview()
      .then((res) => setData(res.data?.data || null))
      .catch((err) => setError(getErrorMessage(err, 'Failed to load dashboard overview')))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    fetchOverview()
  }, [fetchOverview])

  if (loading) return <LoadingSpinner label="Loading dashboard metrics..." fullHeight />
  if (error) return <ErrorMessage message={error} onRetry={fetchOverview} />

  const kpis = data?.kpis || {}
  const statusBreakdown = data?.statusBreakdown || {}
  const salesSeries = data?.salesSeries || []
  const todayOrders = data?.todayOrders || []
  const lowStockProducts = data?.lowStockProducts || []
  const maxRevenue = Math.max(1, ...salesSeries.map((d) => d.revenue))

  const cards = [
    {
      label: "Today's Orders",
      value: kpis.todayOrders ?? 0,
      sub: `Yesterday: ${kpis.yesterdayOrders ?? 0}`,
      icon: ShoppingBag,
      tone: 'bg-blue-50 text-blue-600',
    },
    {
      label: "Today's Revenue",
      value: formatPrice(kpis.todayRevenue ?? 0, currency),
      sub: `Yesterday: ${formatPrice(kpis.yesterdayRevenue ?? 0, currency)}`,
      icon: TrendingUp,
      tone: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Total Revenue',
      value: formatPrice(kpis.totalRevenue ?? 0, currency),
      sub: `${kpis.totalOrders ?? 0} total orders`,
      icon: TrendingUp,
      tone: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Pending Orders',
      value: kpis.pendingOrders ?? 0,
      sub: 'Awaiting confirmation',
      icon: Clock,
      tone: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Incomplete Checkouts',
      value: kpis.activeIncompleteOrders ?? 0,
      sub: 'Ready for call follow-up',
      icon: PhoneCall,
      tone: 'bg-rose-50 text-rose-600',
      to: '/admin/incomplete-orders',
    },
    {
      label: 'Total Customers',
      value: kpis.totalCustomers ?? 0,
      sub: 'Active customer profiles',
      icon: Users,
      tone: 'bg-slate-100 text-slate-700',
      to: '/admin/customers',
    },
  ]

  return (
    <div className="space-y-6">
      <PageMeta title="Admin Dashboard" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard Overview</h1>
          <p className="text-sm text-slate-500">
            Live orders, daily revenue performance, and operational alerts.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchOverview}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-sm font-medium text-slate-700 cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => {
          const Icon = card.icon
          const inner = (
            <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-start justify-between gap-4 hover:border-slate-300 transition-colors">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {card.label}
                </p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{card.value}</p>
                <p className="text-xs text-slate-500 mt-1">{card.sub}</p>
              </div>
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${card.tone}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          )
          return card.to ? (
            <Link key={card.label} to={card.to}>
              {inner}
            </Link>
          ) : (
            <div key={card.label}>{inner}</div>
          )
        })}
      </div>

      {/* Sales Overview + Order Status Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 14-Day Sales Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">14-Day Sales Overview</h2>
              <p className="text-xs text-slate-500">Daily revenue (excluding cancelled orders)</p>
            </div>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
              Last 14 Days
            </span>
          </div>

          <div className="h-56 flex items-end gap-1.5 sm:gap-2.5 pt-6 border-b border-slate-100">
            {salesSeries.map((day) => {
              const pct = Math.max(4, Math.round((day.revenue / maxRevenue) * 100))
              return (
                <div
                  key={day.date}
                  className="flex-1 flex flex-col items-center justify-end h-full group relative"
                >
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none absolute -top-2 bg-slate-900 text-white text-[11px] px-2 py-1 rounded shadow whitespace-nowrap z-10">
                    {day.label}: {formatPrice(day.revenue, currency)} ({day.orders} ord)
                  </div>
                  <div
                    style={{ height: `${day.revenue > 0 ? pct : 3}%` }}
                    className={`w-full max-w-[30px] rounded-t-md transition-all ${
                      day.revenue > 0
                        ? 'bg-emerald-500 group-hover:bg-emerald-600'
                        : 'bg-slate-200'
                    }`}
                  />
                </div>
              )
            })}
          </div>
          <div className="flex justify-between text-[11px] text-slate-400 mt-2">
            <span>{salesSeries[0]?.label}</span>
            <span>{salesSeries[Math.floor(salesSeries.length / 2)]?.label}</span>
            <span>{salesSeries[salesSeries.length - 1]?.label}</span>
          </div>
        </div>

        {/* Order Status Breakdown */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Order Pipeline</h2>
            <Link to="/admin/orders" className="text-xs font-semibold text-emerald-600 hover:underline">
              View All
            </Link>
          </div>
          <div className="space-y-3">
            {['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((status) => {
              const count = statusBreakdown[status] ?? 0
              const total = Math.max(1, kpis.totalOrders || 1)
              const widthPct = Math.round((count / total) * 100)
              return (
                <div key={status} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <AdminStatusBadge status={status} />
                    <span className="font-semibold text-slate-700">{count}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-slate-700 rounded-full"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Today's Orders + Low Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Today&apos;s Orders</h2>
            <Link
              to="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:underline"
            >
              All Orders <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {todayOrders.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No orders placed yet today.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Order</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Total</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {todayOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{ord.orderNumber}</div>
                        <div className="text-xs text-slate-400">{formatDate(ord.createdAt)}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-800">{ord.shippingName || ord.customer?.name}</div>
                        <div className="text-xs text-slate-500">{ord.shippingPhone || ord.customer?.phone}</div>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {formatPrice(ord.total, currency)}
                      </td>
                      <td className="px-4 py-3">
                        <AdminStatusBadge status={ord.status} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          to={`/admin/orders/${ord.id}`}
                          className="text-xs font-semibold text-emerald-600 hover:underline"
                        >
                          Details
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Low Stock Alert */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            <h2 className="text-base font-bold text-slate-900">Low Stock Alerts</h2>
          </div>

          {lowStockProducts.length === 0 ? (
            <p className="text-sm text-slate-500">All active products have healthy stock levels.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {lowStockProducts.map((p) => (
                <li key={p.id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium text-slate-800 truncate">{p.name}</p>
                    {p.sku && <p className="text-xs text-slate-400">{p.sku}</p>}
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-bold shrink-0 ${
                      p.stock <= 0 ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {p.stock} left
                  </span>
                </li>
              ))}
            </ul>
          )}

          <Link
            to="/admin/products"
            className="block text-center text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 py-2 rounded-lg transition-colors"
          >
            Manage Inventory
          </Link>
        </div>
      </div>
    </div>
  )
}
