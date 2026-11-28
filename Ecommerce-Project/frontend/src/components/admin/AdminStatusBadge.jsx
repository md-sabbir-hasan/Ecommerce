// src/components/admin/AdminStatusBadge.jsx
const ORDER_STYLES = {
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
  CONFIRMED: 'bg-blue-50 text-blue-700 border-blue-200',
  SHIPPED: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  DELIVERED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  CANCELLED: 'bg-rose-50 text-rose-700 border-rose-200',
  UNPAID: 'bg-slate-100 text-slate-700 border-slate-200',
  PAID: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  REFUNDED: 'bg-purple-50 text-purple-700 border-purple-200',
  NEW: 'bg-amber-50 text-amber-700 border-amber-200',
  CONTACTED: 'bg-sky-50 text-sky-700 border-sky-200',
  CONVERTED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
}

export default function AdminStatusBadge({ status }) {
  const style = ORDER_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200'
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${style}`}
    >
      {status}
    </span>
  )
}
