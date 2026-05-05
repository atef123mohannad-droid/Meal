import { useEffect, useState } from 'react';
import { getMenuItems, getCategories } from '../../api';
import MenuCard from '../../components/ui/MenuCard';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';
import { useTheme } from '../../context/ThemeContext';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';

export default function MenuPage() {
  const { isDark } = useTheme();
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  useEffect(() => {
    document.title = 'Our Menu — Tasty';
    Promise.all([
      getMenuItems({ available: true }),
      getCategories(),
    ])
      .then(([itemsRes, catRes]) => {
        setItems(itemsRes.data.data || []);
        setCategories(catRes.data.data || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Filter locally for instant UX
  const filtered = items.filter((item) => {
    const catId = item.category?._id ?? item.category;
    const matchCat =
      activeCategory === 'all' || String(catId) === String(activeCategory);
    const matchSearch =
      !searchTerm ||
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="min-h-screen pt-16">
      {/* ── Page Header ─────────────────────────────────────────── */}
      <div className={`py-20 text-center relative overflow-hidden ${
        isDark ? 'bg-gray-900' : 'bg-gray-50'
      }`}>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(220,38,38,0.08)_0%,transparent_70%)]" />
        <div className="relative">
          <h1 className="section-title text-5xl mb-3">Our Menu</h1>
          <p className="section-subtitle">Crafted with love, served with passion</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* ── Search ───────────────────────────────────────────── */}
        <div className="relative max-w-md mx-auto mb-10">
          <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input
            type="text"
            placeholder="Search dishes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full pl-12 pr-4 py-3 rounded-2xl border text-sm focus:outline-none focus:ring-2 focus:ring-red-500 transition ${
              isDark
                ? 'bg-gray-900 border-white/10 text-gray-200 placeholder-gray-600'
                : 'bg-white border-gray-200 text-gray-800 placeholder-gray-400'
            }`}
          />
        </div>

        {/* ── Category Tabs ─────────────────────────────────────── */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          <button
            onClick={() => setActiveCategory('all')}
            className={`px-5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
              activeCategory === 'all'
                ? 'bg-red-600 text-white shadow-lg shadow-red-900/30'
                : isDark
                ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            🍴 All
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              onClick={() => setActiveCategory(cat._id)}
              className={`px-5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
                activeCategory === cat._id
                  ? 'bg-red-600 text-white shadow-lg shadow-red-900/30'
                  : isDark
                  ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {cat.icon} {cat.name}
            </button>
          ))}
        </div>

        {/* ── Results ──────────────────────────────────────────── */}
        {loading ? (
          <LoadingSpinner text="Loading menu..." />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon="🔍"
            title="No items found"
            desc={searchTerm ? `No results for "${searchTerm}"` : 'No items in this category yet.'}
          />
        ) : (
          <>
            <p className={`text-sm mb-6 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
              Showing {filtered.length} {filtered.length === 1 ? 'item' : 'items'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filtered.map((item) => (
                <MenuCard key={item._id} item={item} to={`/menu/${item._id}`} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
