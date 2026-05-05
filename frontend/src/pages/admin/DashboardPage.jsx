import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMenuItems, getCategories, getContacts } from '../../api';
import { CONTACT_SUBMITTED_EVENT } from '../../lib/contactEvents';
import { useTheme } from '../../context/ThemeContext';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

export default function DashboardPage() {
  const { isDark } = useTheme();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    setLoading(true);
    try {
      const [items, cats, contacts] = await Promise.all([
        getMenuItems({}),
        getCategories(),
        getContacts(),
      ]);
      const allItems = items.data.data || [];
      setStats({
        totalItems: allItems.length,
        available: allItems.filter((i) => i.isAvailable).length,
        categories: (cats.data.data || []).length,
        messages: (contacts.data.data || []).length,
        unread: (contacts.data.data || []).filter((c) => !c.isRead).length,
        featured: allItems.filter((i) => i.isFeatured).length,
      });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'Dashboard — Tasty Admin';
    loadStats();
  }, [loadStats]);

  useEffect(() => {
    const onSubmitted = () => loadStats();
    const onVisible = () => {
      if (document.visibilityState === 'visible') loadStats();
    };
    window.addEventListener(CONTACT_SUBMITTED_EVENT, onSubmitted);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener(CONTACT_SUBMITTED_EVENT, onSubmitted);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [loadStats]);

  if (!stats && loading) return <LoadingSpinner />;

  const cards = [
    { label: 'Total Menu Items', value: stats?.totalItems ?? 0, icon: '🍽️', color: 'from-red-600 to-red-700', link: '/admin/items' },
    { label: 'Available Items', value: stats?.available ?? 0, icon: '✅', color: 'from-emerald-600 to-emerald-700', link: '/admin/items' },
    { label: 'Categories', value: stats?.categories ?? 0, icon: '📁', color: 'from-blue-600 to-blue-700', link: '/admin/categories' },
    { label: 'Messages', value: stats?.messages ?? 0, icon: '✉️', color: 'from-amber-500 to-amber-600', link: '/admin/contacts', badge: stats?.unread },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className={`text-3xl font-bold font-display ${isDark ? 'text-white' : 'text-gray-900'}`}>
          Dashboard
        </h1>
        <p className={`mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          Overview of your restaurant management panel
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-10">
        {cards.map((card) => (
          <Link
            key={card.label}
            to={card.link}
            className={`relative p-6 rounded-2xl bg-gradient-to-br ${card.color} text-white shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200`}
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-white/70 mb-1">{card.label}</p>
                <p className="text-4xl font-bold">{card.value}</p>
              </div>
              <span className="text-3xl">{card.icon}</span>
            </div>
            {card.badge > 0 && (
              <span className="absolute top-4 right-4 bg-white text-red-600 text-xs font-bold px-2 py-0.5 rounded-full">
                {card.badge} new
              </span>
            )}
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className={`p-6 rounded-2xl border mb-6 ${isDark ? 'bg-gray-900 border-white/8' : 'bg-white border-gray-200 shadow-sm'}`}>
        <h2 className={`text-lg font-bold font-display mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
          Quick Actions
        </h2>
        <div className="flex flex-wrap gap-3">
          <Link to="/admin/items/new" className="btn-primary text-sm">
            ➕ Add Menu Item
          </Link>
          <Link to="/admin/categories" className="btn-outline text-sm">
            📁 Manage Categories
          </Link>
          <Link to="/admin/contacts" className="btn-outline text-sm">
            ✉️ View Messages
          </Link>
          <Link to="/" target="_blank" className={`inline-flex items-center gap-2 text-sm px-5 py-2.5 rounded-xl border font-medium transition ${
            isDark ? 'border-gray-700 text-gray-400 hover:text-white hover:border-gray-500' : 'border-gray-300 text-gray-600 hover:border-gray-400'
          }`}>
            🌐 View Public Site
          </Link>
        </div>
      </div>
    </div>
  );
}
