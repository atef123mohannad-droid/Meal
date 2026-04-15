import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

const team = [
  { name: 'Chef Marco Rossi', role: 'Executive Chef', emoji: '👨‍🍳', bio: 'Michelin-starred chef with 20 years crafting Italian and Mediterranean cuisine.' },
  { name: 'Layla Nasser', role: 'Pastry Chef', emoji: '🧁', bio: 'Award-winning pastry artist specializing in French techniques and Middle Eastern sweets.' },
  { name: 'Carlos Mendez', role: 'Head Sommelier', emoji: '🍷', bio: 'World-certified sommelier curating the perfect beverage pairings for every dish.' },
];

export default function AboutPage() {
  const { isDark } = useTheme();

  useEffect(() => {
    document.title = 'About Us — Tasty';
  }, []);

  return (
    <div className="min-h-screen pt-16">
      {/* Header */}
      <div className={`py-20 text-center relative overflow-hidden ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(220,38,38,0.08)_0%,transparent_70%)]" />
        <div className="relative">
          <h1 className="section-title text-5xl mb-3">Our Story</h1>
          <p className="section-subtitle">Passion on every plate since 2014</p>
        </div>
      </div>

      {/* Story */}
      <section className="max-w-5xl mx-auto px-4 py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className={`text-3xl font-bold font-display mb-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              A Decade of <span className="text-gradient">Culinary Artistry</span>
            </h2>
            <p className={`leading-relaxed mb-4 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Founded in 2014 by a team of passionate food lovers, Tasty was born from a simple belief:
              that great food has the power to bring people together, create memories, and transform an ordinary
              evening into something extraordinary.
            </p>
            <p className={`leading-relaxed mb-8 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              We source our ingredients from local farmers and trusted suppliers, ensuring every dish that leaves
              our kitchen is crafted from the freshest, finest produce available. Our menu evolves with the seasons,
              celebrating what nature has to offer.
            </p>
            <Link to="/menu" className="btn-primary">Explore Our Menu</Link>
          </div>

          {/* Visual card */}
          <div className={`rounded-3xl p-8 text-center border ${
            isDark ? 'bg-gray-900 border-white/8' : 'bg-white border-gray-200 shadow-lg'
          }`}>
            <div className="text-8xl mb-6">🍽️</div>
            <div className="grid grid-cols-2 gap-6">
              {[
                { val: '2014', label: 'Founded' },
                { val: '15+', label: 'Signature Dishes' },
                { val: '3', label: 'Categories' },
                { val: '5★', label: 'Average Rating' },
              ].map((s) => (
                <div key={s.label} className={`p-4 rounded-xl ${isDark ? 'bg-gray-800' : 'bg-gray-50'}`}>
                  <div className="text-2xl font-bold text-red-400">{s.val}</div>
                  <div className={`text-xs mt-1 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Team */}
      <section className={`py-24 ${isDark ? 'bg-gray-900/50' : 'bg-gray-50'}`}>
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="section-title">Meet Our Team</h2>
            <p className="section-subtitle">The talented people behind every dish</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {team.map((member) => (
              <div
                key={member.name}
                className={`p-8 rounded-2xl border text-center card-hover ${
                  isDark ? 'bg-gray-900 border-white/8' : 'bg-white border-gray-200 shadow-sm'
                }`}
              >
                <div className="text-6xl mb-4">{member.emoji}</div>
                <h3 className={`text-lg font-bold font-display mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {member.name}
                </h3>
                <p className="text-red-400 text-sm font-medium mb-3">{member.role}</p>
                <p className={`text-sm leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{member.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="max-w-5xl mx-auto px-4 py-24">
        <div className="text-center mb-12">
          <h2 className="section-title">Our Values</h2>
          <p className="section-subtitle">The principles that guide everything we do</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            { icon: '🌿', title: 'Sustainability', desc: 'We prioritize eco-friendly practices from sourcing to packaging.' },
            { icon: '❤️', title: 'Heart in Every Dish', desc: 'Every recipe is prepared with genuine care and attention to detail.' },
            { icon: '🤝', title: 'Community First', desc: 'We support local farmers, suppliers, and community initiatives.' },
            { icon: '🔬', title: 'Constant Innovation', desc: 'We never stop experimenting to bring you exciting new flavors.' },
          ].map((v) => (
            <div
              key={v.title}
              className={`p-6 rounded-2xl border flex gap-5 items-start ${
                isDark ? 'bg-gray-900 border-white/8' : 'bg-white border-gray-200 shadow-sm'
              }`}
            >
              <span className="text-4xl">{v.icon}</span>
              <div>
                <h4 className={`font-bold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>{v.title}</h4>
                <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{v.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
