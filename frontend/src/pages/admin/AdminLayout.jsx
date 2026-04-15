import { useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { Bars3Icon } from '@heroicons/react/24/outline';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import BrandLogo from '../../components/ui/BrandLogo';

export default function AdminLayout() {
  const { isAuthenticated, loading } = useAuth();
  const { isDark } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><LoadingSpinner /></div>;
  if (!isAuthenticated) return <Navigate to="/admin/login" replace />;

  return (
    <div className={`flex h-screen overflow-hidden ${isDark ? 'bg-gray-950' : 'bg-gray-50'}`}>
      {/* Desktop Sidebar */}
      <div className="hidden lg:block flex-shrink-0 h-full">
        <AdminSidebar />
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-64">
            <AdminSidebar mobile onClose={() => setSidebarOpen(false)} />
          </div>
          <div
            className="flex-1 bg-gray-950/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile top bar */}
        <div className={`lg:hidden flex items-center gap-4 px-4 h-14 border-b ${
          isDark ? 'bg-gray-900 border-white/8' : 'bg-white border-gray-200'
        }`}>
          <button
            onClick={() => setSidebarOpen(true)}
            className={isDark ? 'text-gray-400' : 'text-gray-600'}
          >
            <Bars3Icon className="w-6 h-6" />
          </button>
          <BrandLogo to="/admin/dashboard" admin />
        </div>

        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
