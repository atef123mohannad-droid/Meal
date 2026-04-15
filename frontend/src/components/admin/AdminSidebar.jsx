import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
  HomeIcon,
  ListBulletIcon,
  PlusCircleIcon,
  TagIcon,
  EnvelopeIcon,
  ArrowRightOnRectangleIcon,
} from '@heroicons/react/24/outline';
import BrandLogo from '../ui/BrandLogo';

const links = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: HomeIcon },
  { to: '/admin/items', label: 'Menu Items', icon: ListBulletIcon },
  { to: '/admin/items/new', label: 'Add Item', icon: PlusCircleIcon },
  { to: '/admin/categories', label: 'Categories', icon: TagIcon },
  { to: '/admin/contacts', label: 'Messages', icon: EnvelopeIcon },
];

export default function AdminSidebar({ mobile = false, onClose }) {
  const { logout, user } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'bg-red-600 text-white shadow-lg shadow-red-900/30'
        : isDark
        ? 'text-gray-400 hover:bg-gray-800 hover:text-white'
        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
    }`;

  return (
    <aside className={`flex flex-col h-full ${
      isDark ? 'bg-gray-900' : 'bg-white border-r border-gray-200'
    } ${mobile ? '' : 'w-64'}`}>
      {/* Logo */}
      <div className={`p-6 border-b ${isDark ? 'border-white/8' : 'border-gray-200'}`}>
        <div className="flex items-center justify-between">
          <BrandLogo to="/admin/dashboard" admin />
          {mobile && (
            <button onClick={onClose} className="text-gray-400 hover:text-white text-xl">✕</button>
          )}
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/admin/dashboard'}
            className={linkClass}
            onClick={mobile ? onClose : undefined}
          >
            <link.icon className="w-5 h-5" />
            {link.label}
          </NavLink>
        ))}
      </nav>

      {/* User & Logout */}
      <div className={`p-4 border-t ${isDark ? 'border-white/8' : 'border-gray-200'}`}>
        {user && (
          <div className={`mb-3 px-4 py-3 rounded-xl ${isDark ? 'bg-gray-800' : 'bg-gray-50'}`}>
            <div className={`text-xs font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{user.name}</div>
            <div className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{user.email}</div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium transition ${
            isDark ? 'text-gray-400 hover:bg-red-900/30 hover:text-red-400' : 'text-gray-600 hover:bg-red-50 hover:text-red-600'
          }`}
        >
          <ArrowRightOnRectangleIcon className="w-5 h-5" />
          Logout
        </button>
      </div>
    </aside>
  );
}
