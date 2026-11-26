// src/pages/HomePage.jsx — Customer-facing landing page shell
import { useEffect, useState } from 'react'
import { ShoppingBag, CheckCircle, Truck, Shield } from 'lucide-react'
import { checkHealth } from '../api/health'

export default function HomePage() {
  const [apiStatus, setApiStatus] = useState('checking')

  useEffect(() => {
    checkHealth()
      .then(() => setApiStatus('connected'))
      .catch(() => setApiStatus('unavailable'))
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* ── Navbar ── */}
      <nav className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-6 w-6 text-blue-600" />
            <span className="font-bold text-lg text-gray-900">
              {import.meta.env.VITE_APP_NAME || 'E-commerce Store'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${
                apiStatus === 'connected'
                  ? 'bg-green-100 text-green-700'
                  : apiStatus === 'unavailable'
                  ? 'bg-red-100 text-red-700'
                  : 'bg-yellow-100 text-yellow-700'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-current" />
              API {apiStatus}
            </span>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="mb-6 inline-flex items-center gap-2 bg-blue-100 text-blue-700 text-sm font-medium px-4 py-1.5 rounded-full">
          🚀 Phase 1 — Foundation Complete
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-6">
          Your E-commerce Store<br />
          <span className="text-blue-600">is Ready to Build</span>
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-10">
          The project foundation is set up with React, Vite, Tailwind CSS on the frontend
          and Node.js, Express, Prisma, PostgreSQL on the backend. Product pages, ordering
          and admin features will be added in the next phases.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <button className="btn-primary text-base px-8 py-3">
            Browse Products (Coming Soon)
          </button>
          <button className="btn-secondary text-base px-8 py-3">
            Admin Login (Coming Soon)
          </button>
        </div>
      </main>

      {/* ── Feature tiles ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            {
              icon: <CheckCircle className="h-8 w-8 text-blue-600" />,
              title: 'Secure Checkout',
              desc: 'Cash on Delivery with Bangladesh address validation',
            },
            {
              icon: <Truck className="h-8 w-8 text-blue-600" />,
              title: 'Delivery Tracking',
              desc: 'Inside & Outside Dhaka delivery charge calculation',
            },
            {
              icon: <Shield className="h-8 w-8 text-blue-600" />,
              title: 'Admin Dashboard',
              desc: 'Full order, product and customer management',
            },
          ].map((f) => (
            <div key={f.title} className="card text-center">
              <div className="flex justify-center mb-4">{f.icon}</div>
              <h3 className="font-semibold text-gray-900 mb-2">{f.title}</h3>
              <p className="text-sm text-gray-500">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-white border-t border-gray-200 py-6 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} E-commerce Store — Foundation v1.0
      </footer>
    </div>
  )
}
