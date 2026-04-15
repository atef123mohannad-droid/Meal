import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMenuItems } from '../../api';
import MenuCard from '../../components/ui/MenuCard';
import { useTheme } from '../../context/ThemeContext';

export default function HomePage() {
  const { isDark } = useTheme();
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    document.title = 'Tasty — Fine Dining Experience';
    getMenuItems({ available: true })
      .then((res) => {
        const all = res.data.data || [];
        setFeatured(all.filter((i) => i.isFeatured).slice(0, 3));
      })
      .catch(() => {});
  }, []);

  return (
    <div className="overflow-hidden">
      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center justify-center">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-gray-950 via-red-950/20 to-gray-950" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(220,38,38,0.12)_0%,transparent_70%)]" />

        {/* Decorative circles */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-red-600/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-amber-500/8 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />

        <div className="relative max-w-5xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-red-500/10 border border-red-500/30 rounded-full px-4 py-2 mb-8 text-red-400 text-sm font-medium">
            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            Now Open · Mon–Sun 11 AM – 11 PM
          </div>

          <h1 className="text-5xl md:text-7xl font-bold font-display leading-tight mb-6">
            <span className={isDark ? 'text-white' : 'text-gray-900'}>A Taste of</span>
            <br />
            <span className="text-gradient">True Excellence</span>
          </h1>

          <p className={`text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed ${
            isDark ? 'text-gray-400' : 'text-gray-600'
          }`}>
            Experience the finest flavors crafted with passion, premium ingredients, and a love for culinary art.
            Every dish tells a story worth savouring.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/menu" className="btn-primary text-base px-8 py-4">
              🍽️ Explore Our Menu
            </Link>
            <Link to="/contact" className="btn-outline text-base px-8 py-4">
              📞 Reserve a Table
            </Link>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce">
          <div className="w-px h-10 bg-gradient-to-b from-red-500 to-transparent" />
          <span className="text-xs text-gray-500">Scroll to explore</span>
        </div>
      </section>

      {/* ── Stats ────────────────────────────────────────────────── */}
      <section className={`py-16 border-y ${isDark ? 'border-white/8 bg-gray-900/50' : 'border-gray-200 bg-gray-50'}`}>
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: '15+', label: 'Menu Items' },
              { value: '3', label: 'Categories' },
              { value: '5★', label: 'Rating' },
              { value: '10+', label: 'Years of Excellence' },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="text-3xl font-bold text-red-400 font-display">{stat.value}</div>
                <div className={`text-sm mt-1 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Items ───────────────────────────────────────── */}
      {featured.length > 0 && (
        <section className="py-24">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="section-title">Chef's Favorites</h2>
              <p className="section-subtitle">Handpicked dishes loved by our guests</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {featured.map((item) => (
                <MenuCard key={item._id} item={item} to={`/menu/${item._id}`} />
              ))}
            </div>
            <div className="text-center mt-12">
              <Link to="/menu" className="btn-primary">
                View Full Menu →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ── Why Us ──────────────────────────────────────────────── */}
      <section className={`py-24 ${isDark ? 'bg-gray-900/50' : 'bg-gray-50'}`}>
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="section-title">Why Choose Us</h2>
            <p className="section-subtitle">More than just a meal — an experience</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: '👨‍🍳', title: 'Master Chefs', desc: 'Our team of award-winning chefs brings decades of culinary expertise to every plate.' },
              { icon: '🌿', title: 'Fresh Ingredients', desc: 'We source locally grown, seasonal ingredients to ensure peak flavor and quality.' },
              { icon: '✨', title: 'Memorable Ambiance', desc: 'Dine in an atmosphere that blends elegance, warmth, and modern sophistication.' },
            ].map((f) => (
              <div key={f.title} className={`p-8 rounded-2xl border text-center ${
                isDark ? 'bg-gray-900 border-white/8' : 'bg-white border-gray-200 shadow-sm'
              }`}>
                <div className="text-5xl mb-4">{f.icon}</div>
                <h3 className={`text-xl font-bold font-display mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>{f.title}</h3>
                <p className={`text-sm leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ──────────────────────────────────────────── */}
      <section className="py-24 bg-gradient-to-r from-red-900 via-red-800 to-red-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(251,191,36,0.12)_0%,transparent_70%)]" />
        <div className="relative max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold font-display text-white mb-4">
            Ready for an Unforgettable Dining Experience?
          </h2>
          <p className="text-red-200 mb-8 text-lg">
            Book your table today and let us take care of the rest.
          </p>
          <Link to="/contact" className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-gray-900 font-bold px-8 py-4 rounded-xl transition-all duration-200 shadow-lg hover:shadow-amber-500/30">
            📅 Book a Table Now
          </Link>
        </div>
      </section>
    </div>
  );
}
