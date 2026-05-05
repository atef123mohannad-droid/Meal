import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getMenuItem } from '../../api';
import { useTheme } from '../../context/ThemeContext';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';
import { resolvePublicUrl } from '../../lib/resolvePublicUrl';

export default function MenuItemPage() {
  const { id } = useParams();
  const { isDark } = useTheme();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const fallbackImage = '/images/menu/placeholder.svg';

  useEffect(() => {
    getMenuItem(id)
      .then((res) => {
        const data = res.data?.data || null;
        setItem(data);
        if (data?.name) document.title = `${data.name} — Tasty`;
      })
      .catch(() => setItem(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner text="Loading item..." />;

  if (!item) {
    return (
      <div className="min-h-screen pt-24 max-w-7xl mx-auto px-4">
        <EmptyState icon="🍽️" title="Item not found" desc="This menu item is unavailable or no longer exists." />
      </div>
    );
  }

  const imageUrl =
    item.image && String(item.image).trim() ? resolvePublicUrl(item.image) : fallbackImage;

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="max-w-6xl mx-auto px-4">
        <Link to="/menu" className="inline-flex items-center gap-2 text-sm text-red-400 hover:text-red-300 mb-6">
          ← Back to menu
        </Link>

        <div className={`rounded-2xl overflow-hidden border ${
          isDark ? 'bg-gray-900 border-white/10' : 'bg-white border-gray-200 shadow-sm'
        }`}>
          <div className="h-72 md:h-96 bg-gray-800">
            <img
              src={imageUrl}
              alt={item.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
              onError={(e) => {
                if (e.currentTarget.src.endsWith(fallbackImage)) return;
                e.currentTarget.src = fallbackImage;
              }}
            />
          </div>

          <div className="p-6 md:p-8">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {item.isFeatured && (
                <span className="bg-amber-400/90 text-gray-900 text-xs font-bold px-2.5 py-1 rounded-full">
                  ⭐ Featured
                </span>
              )}
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                item.isAvailable ? 'bg-emerald-500/90 text-white' : 'bg-gray-600/90 text-gray-200'
              }`}>
                {item.isAvailable ? '✓ Available' : '✗ Unavailable'}
              </span>
              {item.category && (
                <span className={`text-xs font-medium px-2 py-0.5 rounded-md ${
                  isDark ? 'bg-red-900/40 text-red-300' : 'bg-red-50 text-red-600'
                }`}>
                  {item.category.icon} {item.category.name}
                </span>
              )}
            </div>

            <h1 className={`text-3xl md:text-4xl font-bold font-display mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {item.name}
            </h1>

            <p className={`text-base leading-relaxed mb-6 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
              {item.description}
            </p>

            <div className="flex flex-wrap items-center gap-5">
              <span className="text-3xl font-bold text-red-400">${Number(item.price).toFixed(2)}</span>
              {item.preparationTime && (
                <span className={isDark ? 'text-gray-400' : 'text-gray-500'}>
                  ⏱ {item.preparationTime} min
                </span>
              )}
            </div>

            {item.tags?.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      isDark ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
