import { useEffect, useState } from 'react';
import { submitContact } from '../../api';
import { CONTACT_SUBMITTED_EVENT } from '../../lib/contactEvents';
import { useTheme } from '../../context/ThemeContext';
import toast from 'react-hot-toast';

const contactInfo = [
  { icon: '📍', label: 'Address', value: '123 Gourmet Avenue, Foodie City, FC 12345' },
  { icon: '📞', label: 'Phone', value: '+1 (555) 123-4567' },
  { icon: '✉️', label: 'Email', value: 'hello@tasty.com' },
  { icon: '🕐', label: 'Hours', value: 'Monday – Sunday: 11 AM – 11 PM' },
];

const INITIAL_FORM = { name: '', email: '', phone: '', subject: '', message: '' };

export default function ContactPage() {
  const { isDark } = useTheme();
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Contact Us — Tasty';
  }, []);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email';
    if (!form.subject.trim()) e.subject = 'Subject is required';
    if (!form.message.trim()) e.message = 'Message is required';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      await submitContact(form);
      window.dispatchEvent(new CustomEvent(CONTACT_SUBMITTED_EVENT));
      toast.success('Message sent! We\'ll get back to you soon. 🎉');
      setForm(INITIAL_FORM);
    } catch {
      toast.error('Failed to send message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  return (
    <div className="min-h-screen pt-16">
      {/* Header */}
      <div className={`py-20 text-center relative overflow-hidden ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(220,38,38,0.08)_0%,transparent_70%)]" />
        <div className="relative">
          <h1 className="section-title text-5xl mb-3">Get In Touch</h1>
          <p className="section-subtitle">We'd love to hear from you</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
          {/* Contact Info Panel */}
          <div className="lg:col-span-2 space-y-6">
            <h2 className={`text-2xl font-bold font-display ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Contact Information
            </h2>
            <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>
              Visit us, call us, or drop us an email. We're always happy to chat!
            </p>

            {contactInfo.map((info) => (
              <div key={info.label} className={`flex gap-4 p-5 rounded-2xl border ${
                isDark ? 'bg-gray-900 border-white/8' : 'bg-white border-gray-200 shadow-sm'
              }`}>
                <span className="text-2xl">{info.icon}</span>
                <div>
                  <div className={`text-xs font-semibold uppercase tracking-wide mb-1 ${
                    isDark ? 'text-gray-500' : 'text-gray-400'
                  }`}>{info.label}</div>
                  <div className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{info.value}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-3">
            <div className={`p-8 rounded-3xl border ${
              isDark ? 'bg-gray-900 border-white/8' : 'bg-white border-gray-200 shadow-sm'
            }`}>
              <h2 className={`text-2xl font-bold font-display mb-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Send a Message
              </h2>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Name */}
                  <div>
                    <label className={`block text-sm font-medium mb-1.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="John Doe"
                      className={`input-field ${errors.name ? 'border-red-500 ring-1 ring-red-500' : ''}`}
                    />
                    {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
                  </div>

                  {/* Email */}
                  <div>
                    <label className={`block text-sm font-medium mb-1.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      Email *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="john@example.com"
                      className={`input-field ${errors.email ? 'border-red-500 ring-1 ring-red-500' : ''}`}
                    />
                    {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label className={`block text-sm font-medium mb-1.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Phone (optional)
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+1 555 000 0000"
                    className="input-field"
                  />
                </div>

                {/* Subject */}
                <div>
                  <label className={`block text-sm font-medium mb-1.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Subject *
                  </label>
                  <input
                    type="text"
                    name="subject"
                    value={form.subject}
                    onChange={handleChange}
                    placeholder="Table reservation, feedback, etc."
                    className={`input-field ${errors.subject ? 'border-red-500 ring-1 ring-red-500' : ''}`}
                  />
                  {errors.subject && <p className="text-red-400 text-xs mt-1">{errors.subject}</p>}
                </div>

                {/* Message */}
                <div>
                  <label className={`block text-sm font-medium mb-1.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Message *
                  </label>
                  <textarea
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    rows={5}
                    placeholder="Tell us how we can help..."
                    className={`input-field resize-none ${errors.message ? 'border-red-500 ring-1 ring-red-500' : ''}`}
                  />
                  {errors.message && <p className="text-red-400 text-xs mt-1">{errors.message}</p>}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary w-full justify-center disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Sending...
                    </>
                  ) : (
                    '✉️ Send Message'
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
