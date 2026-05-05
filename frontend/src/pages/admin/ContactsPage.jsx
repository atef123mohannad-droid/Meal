import { useCallback, useEffect, useState } from 'react';
import { getContacts, markContactRead } from '../../api';
import { CONTACT_SUBMITTED_EVENT } from '../../lib/contactEvents';
import { useTheme } from '../../context/ThemeContext';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';
import toast from 'react-hot-toast';

export default function ContactsPage() {
  const { isDark } = useTheme();
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selected, setSelected] = useState(null);

  const loadContacts = useCallback(async ({ silent = false } = {}) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    try {
      const res = await getContacts();
      const list = res.data.data || [];
      setContacts(list);
      setSelected((prev) =>
        prev ? list.find((c) => c._id === prev._id) ?? prev : null
      );
    } catch {
      toast.error('Failed to load messages');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'Messages — Tasty Admin';
    loadContacts({ silent: false });
  }, [loadContacts]);

  useEffect(() => {
    const onSubmitted = () => loadContacts({ silent: true });
    const onVisible = () => {
      if (document.visibilityState === 'visible') loadContacts({ silent: true });
    };
    window.addEventListener(CONTACT_SUBMITTED_EVENT, onSubmitted);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener(CONTACT_SUBMITTED_EVENT, onSubmitted);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [loadContacts]);

  const handleRead = async (id) => {
    try {
      await markContactRead(id);
      setContacts((prev) => prev.map((c) => (c._id === id ? { ...c, isRead: true } : c)));
    } catch (e) {
      console.error(e);
    }
  };

  const handleSelect = (contact) => {
    setSelected(contact);
    if (!contact.isRead) handleRead(contact._id);
  };

  const unread = contacts.filter((c) => !c.isRead).length;

  return (
    <div>
      <div className="mb-8">
        <h1 className={`text-3xl font-bold font-display ${isDark ? 'text-white' : 'text-gray-900'}`}>
          Messages
          {unread > 0 && (
            <span className="ml-3 text-base font-normal bg-red-500 text-white px-2.5 py-0.5 rounded-full">
              {unread} unread
            </span>
          )}
        </h1>
        <div className={`mt-1 flex flex-wrap items-center gap-x-4 gap-y-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          <span>{contacts.length} total contact submissions</span>
          <button
            type="button"
            onClick={() => loadContacts({ silent: true })}
            disabled={loading || refreshing}
            className={`text-sm font-medium underline-offset-2 hover:underline disabled:opacity-50 ${
              isDark ? 'text-red-400' : 'text-red-600'
            }`}
          >
            {refreshing ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>
      </div>

      {loading && contacts.length === 0 ? (
        <LoadingSpinner />
      ) : contacts.length === 0 ? (
        <EmptyState icon="✉️" title="No messages yet" desc="Contact form submissions will appear here." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* List */}
          <div className={`lg:col-span-2 space-y-2 ${selected ? '' : 'lg:col-span-5'}`}>
            {contacts.map((contact) => (
              <button
                key={contact._id}
                onClick={() => handleSelect(contact)}
                className={`w-full text-left p-4 rounded-2xl border transition ${
                  selected?._id === contact._id
                    ? 'border-red-500 bg-red-500/10'
                    : isDark
                    ? 'bg-gray-900 border-white/8 hover:border-white/20'
                    : 'bg-white border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      {!contact.isRead && (
                        <span className="w-2 h-2 bg-red-500 rounded-full flex-shrink-0" />
                      )}
                      <span className={`font-semibold truncate text-sm ${
                        isDark ? 'text-white' : 'text-gray-900'
                      }`}>
                        {contact.name}
                      </span>
                    </div>
                    <p className={`text-xs truncate mt-0.5 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                      {contact.subject}
                    </p>
                  </div>
                  <span className={`text-xs flex-shrink-0 ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>
                    {new Date(contact.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className={`text-xs mt-2 line-clamp-1 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                  {contact.message}
                </p>
              </button>
            ))}
          </div>

          {/* Detail Panel */}
          {selected && (
            <div className={`lg:col-span-3 p-6 rounded-2xl border ${
              isDark ? 'bg-gray-900 border-white/8' : 'bg-white border-gray-200 shadow-sm'
            }`}>
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className={`text-xl font-bold font-display ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {selected.subject}
                  </h2>
                  <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    From: {selected.name} · {selected.email}
                    {selected.phone && ` · ${selected.phone}`}
                  </p>
                  <p className={`text-xs mt-0.5 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                    {new Date(selected.createdAt).toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={() => setSelected(null)}
                  className={`text-lg ${isDark ? 'text-gray-500 hover:text-white' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  ✕
                </button>
              </div>

              <div className={`p-4 rounded-xl ${isDark ? 'bg-gray-800' : 'bg-gray-50'}`}>
                <p className={`text-sm leading-relaxed whitespace-pre-wrap ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  {selected.message}
                </p>
              </div>

              <a
                href={`mailto:${selected.email}?subject=Re: ${selected.subject}`}
                className="btn-primary mt-6 inline-flex"
              >
                ✉️ Reply via Email
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
