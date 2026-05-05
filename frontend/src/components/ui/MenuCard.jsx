import { useTheme } from '../../context/ThemeContext';
import { Link } from 'react-router-dom';
import { resolvePublicUrl } from '../../lib/resolvePublicUrl';

/** Reusable card for displaying a menu item */
export default function MenuCard({ item, to }) {
  const { isDark } = useTheme();
  const fallbackImage = '/images/menu/placeholder.svg';
  const imageUrl =
    item.image && String(item.image).trim() ? resolvePublicUrl(item.image) : fallbackImage;
  const isClickable = Boolean(to);
  const Wrapper = isClickable ? Link : 'div';

  return (
    <Wrapper
      to={to}
      className={`group block rounded-2xl overflow-hidden border card-hover ${
        isDark ? 'bg-gray-900 border-white/8' : 'bg-white border-gray-200 shadow-sm'
      } ${isClickable ? 'cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500/60' : ''}`}
      aria-label={isClickable ? `View details for ${item.name}` : undefined}
    >
      {/* Image */}
      <div className="relative h-48 overflow-hidden bg-gray-800">
        <img
          src={imageUrl}
          alt={item.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={(e) => {
            if (e.currentTarget.src.endsWith(fallbackImage)) return;
            e.currentTarget.src = fallbackImage;
          }}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />

        {/* Availability badge */}
        <div className={`absolute top-3 right-3 text-xs font-semibold px-2.5 py-1 rounded-full ${
          item.isAvailable
            ? 'bg-emerald-500/90 text-white'
            : 'bg-gray-600/90 text-gray-200'
        }`}>
          {item.isAvailable ? '✓ Available' : '✗ Unavailable'}
        </div>

        {/* Featured badge */}
        {item.isFeatured && (
          <div className="absolute top-3 left-3 bg-amber-400/90 text-gray-900 text-xs font-bold px-2.5 py-1 rounded-full">
            ⭐ Featured
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        {/* Category tag */}
        {item.category && (
          <span className={`inline-flex items-center gap-1 text-xs font-medium mb-2 px-2 py-0.5 rounded-md ${
            isDark ? 'bg-red-900/40 text-red-300' : 'bg-red-50 text-red-600'
          }`}>
            {item.category.icon} {item.category.name}
          </span>
        )}

        <h3 className={`font-bold text-lg font-display mb-1 ${
          isDark ? 'text-white' : 'text-gray-900'
        }`}>
          {item.name}
        </h3>

        <p className={`text-sm leading-relaxed line-clamp-2 mb-4 ${
          isDark ? 'text-gray-400' : 'text-gray-600'
        }`}>
          {item.description}
        </p>

        <div className="flex items-center justify-between">
          <span className="text-xl font-bold text-red-400">
            ${item.price.toFixed(2)}
          </span>
          {item.preparationTime && (
            <span className={`text-xs flex items-center gap-1 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
              ⏱ {item.preparationTime} min
            </span>
          )}
        </div>

        {/* Tags */}
        {item.tags && item.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {item.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className={`text-xs px-2 py-0.5 rounded-full ${
                  isDark ? 'bg-gray-800 text-gray-500' : 'bg-gray-100 text-gray-500'
                }`}
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </Wrapper>
  );
}
