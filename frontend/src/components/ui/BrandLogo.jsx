import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

/**
 * Reusable brand logo for public and admin areas.
 */
export default function BrandLogo({ to = '/', admin = false, compact = false }) {
  const { isDark } = useTheme();

  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group">
      <span className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-amber-400 text-white shadow-lg shadow-red-900/35">
        <span className="text-sm font-black tracking-tight">T</span>
      </span>
      {!compact && (
        <span className={`text-xl font-bold font-display transition ${isDark ? 'text-white' : 'text-gray-900'}`}>
          <span className="text-red-500">Tasty</span>
          {admin ? ' Admin' : ''}
        </span>
      )}
    </Link>
  );
}
