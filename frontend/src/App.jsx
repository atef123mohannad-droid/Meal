import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';

// Layout
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';

// Public Pages
import HomePage from './pages/public/HomePage';
import MenuPage from './pages/public/MenuPage';
import MenuItemPage from './pages/public/MenuItemPage';
import AboutPage from './pages/public/AboutPage';
import ContactPage from './pages/public/ContactPage';

// Admin
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminLayout from './pages/admin/AdminLayout';
import DashboardPage from './pages/admin/DashboardPage';
import AdminItemsPage from './pages/admin/AdminItemsPage';
import ItemFormPage from './pages/admin/ItemFormPage';
import CategoriesPage from './pages/admin/CategoriesPage';
import ContactsPage from './pages/admin/ContactsPage';

/** Public layout wrapper — Navbar + page content + Footer */
function PublicLayout({ children }) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: {
                background: '#1f2937',
                color: '#f3f4f6',
                borderRadius: '12px',
                border: '1px solid rgba(255,255,255,0.08)',
              },
            }}
          />
          <Routes>
            {/* ── Public Routes ─────────────────────────────── */}
            <Route
              path="/"
              element={
                <PublicLayout>
                  <HomePage />
                </PublicLayout>
              }
            />
            <Route
              path="/menu"
              element={
                <PublicLayout>
                  <MenuPage />
                </PublicLayout>
              }
            />
            <Route
              path="/menu/:id"
              element={
                <PublicLayout>
                  <MenuItemPage />
                </PublicLayout>
              }
            />
            <Route
              path="/about"
              element={
                <PublicLayout>
                  <AboutPage />
                </PublicLayout>
              }
            />
            <Route
              path="/contact"
              element={
                <PublicLayout>
                  <ContactPage />
                </PublicLayout>
              }
            />

            {/* ── Admin Login ───────────────────────────────── */}
            <Route path="/admin/login" element={<AdminLoginPage />} />

            {/* ── Admin Dashboard (protected) ───────────────── */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="items" element={<AdminItemsPage />} />
              <Route path="items/new" element={<ItemFormPage />} />
              <Route path="items/:id/edit" element={<ItemFormPage />} />
              <Route path="categories" element={<CategoriesPage />} />
              <Route path="contacts" element={<ContactsPage />} />
            </Route>

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
