import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext.jsx'
import HomePage from './pages/HomePage.jsx'
import ProductDetailPage from './pages/ProductDetailPage.jsx'
import CartPage from './pages/CartPage.jsx'
import CheckoutPage from './pages/CheckoutPage.jsx'
import OrderTrackingPage from './pages/OrderTrackingPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

import ProtectedRoute from './components/admin/ProtectedRoute.jsx'
import AdminLayout from './components/admin/AdminLayout.jsx'
import AdminLoginPage from './pages/admin/AdminLoginPage.jsx'
import AdminDashboardPage from './pages/admin/AdminDashboardPage.jsx'
import AdminOrdersPage from './pages/admin/AdminOrdersPage.jsx'
import AdminOrderDetailPage from './pages/admin/AdminOrderDetailPage.jsx'
import AdminProductsPage from './pages/admin/AdminProductsPage.jsx'
import AdminCustomersPage from './pages/admin/AdminCustomersPage.jsx'
import AdminIncompleteOrdersPage from './pages/admin/AdminIncompleteOrdersPage.jsx'
import AdminLandingPagePage from './pages/admin/AdminLandingPagePage.jsx'
import AdminSettingsPage from './pages/admin/AdminSettingsPage.jsx'
import AdminStaffPage from './pages/admin/AdminStaffPage.jsx'

/** Admin-only page guard: staff are sent to the orders page instead. */
function AdminOnly({ children }) {
  return (
    <ProtectedRoute roles={['ADMIN']} fallback="/admin/orders">
      {children}
    </ProtectedRoute>
  )
}

function AdminHome() {
  const { user } = useAuth()
  return <Navigate to={user?.role === 'STAFF' ? '/admin/orders' : '/admin/dashboard'} replace />
}

export default function App() {
  return (
    <Routes>
      {/* Customer Storefront Routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/product/:slug" element={<ProductDetailPage />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/checkout" element={<CheckoutPage />} />
      <Route path="/track-order" element={<OrderTrackingPage />} />

      {/* Admin Authentication */}
      <Route path="/admin/login" element={<AdminLoginPage />} />

      {/* Protected Admin Dashboard Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={['ADMIN', 'STAFF']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminHome />} />
        <Route path="dashboard" element={<AdminOnly><AdminDashboardPage /></AdminOnly>} />
        <Route path="orders" element={<AdminOrdersPage />} />
        <Route path="orders/:id" element={<AdminOrderDetailPage />} />
        <Route path="incomplete-orders" element={<AdminOnly><AdminIncompleteOrdersPage /></AdminOnly>} />
        <Route path="products" element={<AdminOnly><AdminProductsPage /></AdminOnly>} />
        <Route path="landing-page" element={<AdminOnly><AdminLandingPagePage /></AdminOnly>} />
        <Route path="customers" element={<AdminOnly><AdminCustomersPage /></AdminOnly>} />
        <Route path="staff" element={<AdminOnly><AdminStaffPage /></AdminOnly>} />
        <Route path="settings" element={<AdminOnly><AdminSettingsPage /></AdminOnly>} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
