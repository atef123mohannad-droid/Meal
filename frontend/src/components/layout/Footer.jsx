import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import BrandLogo from '../ui/BrandLogo';

export default function Footer() {
  const { isDark } = useTheme();
  const year = new Date().getFullYear();

  return (
    <footer className={`border-t ${
      isDark ? 'bg-gray-950 border-white/10' : 'bg-gray-50 border-gray-200'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Brand */}
          <div>
            <div className="mb-4">
              <BrandLogo />
            </div>
            <p className={`text-sm leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              A fine dining experience crafted with passion and the finest ingredients. Come taste the difference.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className={`font-semibold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>Quick Links</h4>
            <ul className="space-y-2">
              {[
                { to: '/', label: 'Home' },
                { to: '/menu', label: 'Our Menu' },
                { to: '/about', label: 'About Us' },
                { to: '/contact', label: 'Contact' },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className={`text-sm transition-colors duration-200 ${
                      isDark ? 'text-gray-400 hover:text-red-400' : 'text-gray-600 hover:text-red-600'
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className={`font-semibold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>Contact</h4>
            <ul className={`space-y-2 text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              <li>📍 123 Gourmet Avenue, Foodie City</li>
              <li>📞 +1 (555) 123-4567</li>
              <li>✉️ hello@tasty.com</li>
              <li>🕐 Mon-Sun: 11 AM – 11 PM</li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className={`mt-10 pt-6 border-t flex flex-col sm:flex-row justify-between items-center gap-3 ${
          isDark ? 'border-white/10' : 'border-gray-200'
        }`}>
          <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
            © {year} Tasty. All rights reserved.
          </p>
          <Link
            to="/admin/login"
            className={`text-xs transition ${isDark ? 'text-gray-600 hover:text-gray-400' : 'text-gray-400 hover:text-gray-600'}`}
          >
            Admin Login
          </Link>
        </div>
      </div>
    </footer>
  );
}
