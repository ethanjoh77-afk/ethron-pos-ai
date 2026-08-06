import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import ProtectedRoute from '@/components/layout/ProtectedRoute'
import AppShell from '@/components/layout/AppShell'
import { ToastContainer } from '@/components/ui/toast'
import LoginPage from '@/modules/auth/LoginPage'
import RegisterPage from '@/modules/auth/RegisterPage'
import DashboardPage from '@/modules/dashboard/DashboardPage'
import PosPage from '@/modules/pos/PosPage'
import ProductsPage from '@/modules/products/ProductsPage'
import InventoryPage from '@/modules/inventory/InventoryPage'
import PurchasesPage from '@/modules/purchases/PurchasesPage'
import SuppliersPage from '@/modules/suppliers/SuppliersPage'
import CustomersPage from '@/modules/customers/CustomersPage'
import ReportsPage from '@/modules/reports/ReportsPage'
import ExpensesPage from '@/modules/expenses/ExpensesPage'
import ReturnsPage from '@/modules/returns/ReturnsPage'
import BarcodeCenterPage from '@/modules/barcode/BarcodeCenterPage'
import AiAssistantPage from '@/modules/ai-assistant/AiAssistantPage'
import SettingsPage from '@/modules/settings/SettingsPage'

export default function App() {
  return (
    <BrowserRouter>
      <ToastContainer />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/pos" element={<PosPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/inventory" element={<InventoryPage />} />
            <Route path="/purchases" element={<PurchasesPage />} />
            <Route path="/suppliers" element={<SuppliersPage />} />
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/expenses" element={<ExpensesPage />} />
            <Route path="/returns" element={<ReturnsPage />} />
            <Route path="/barcode" element={<BarcodeCenterPage />} />
            <Route path="/ai-assistant" element={<AiAssistantPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
