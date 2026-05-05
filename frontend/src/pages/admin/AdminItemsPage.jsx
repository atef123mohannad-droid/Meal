import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMenuItems, deleteMenuItem, toggleItemAvailability } from '../../api';
import { useTheme } from '../../context/ThemeContext';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';
import toast from 'react-hot-toast';
import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/outline';
import { resolvePublicUrl } from '../../lib/resolvePublicUrl';

export default function AdminItemsPage() {
  const { isDark } = useTheme();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    document.title = 'Menu Items — Tasty Admin';
    fetchItems();
  }, []);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await getMenuItems({});
      setItems(res.data.data || []);
    } catch {
      toast.error('Failed to load items');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this menu item?')) return;
    try {
      await deleteMenuItem(id);
      setItems((prev) => prev.filter((i) => i._id !== id));
      toast.success('Item deleted');
    } catch {
      toast.error('Failed to delete item');
    }
  };

  const handleToggle = async (id) => {
    try {
      const res = await toggleItemAvailability(id);
      setItems((prev) =>
        prev.map((i) => (i._id === id ? { ...i, isAvailable: res.data.data.isAvailable } : i))
      );
      toast.success('Availability updated');
    } catch {
      toast.error('Failed to update availability');
    }
  };
  const filtered = items.filter((i) =>
    i.name.toLowerCase().includes(search.toLowerCase())
  );
  return (
  
    <div>
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className={`text-3xl font-bold font-display ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Menu Items
          </h1>
          <p className={`mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            {items.length} total items
          </p>
        </div>
        <Link to="/admin/items/new" className="btn-primary">
          ➕ Add Item
        </Link>
      </div>

      {/* Search */}
      <input
        type="text"
        placeholder="Search items..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="input-field max-w-sm mb-6"
      />

      {loading ? (
        <LoadingSpinner />
      ) : filtered.length === 0 ? (
        <EmptyState icon="🍽️" title="No items found" desc="Add your first menu item to get started" />
      ) : (
        <div className={`rounded-2xl border overflow-hidden ${
          isDark ? 'border-white/8' : 'border-gray-200'
        }`}>
          <table className="w-full text-sm">
            <thead>
              <tr className={isDark ? 'bg-gray-800 text-gray-400' : 'bg-gray-50 text-gray-600'}>
                <th className="px-4 py-3 text-left font-medium">Item</th>
                <th className="px-4 py-3 text-left font-medium hidden md:table-cell">Category</th>
                <th className="px-4 py-3 text-left font-medium">Price</th>
                <th className="px-4 py-3 text-left font-medium">Available</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item, idx) => (
                <tr
                  key={item._id}
                  className={`border-t transition ${
                    isDark
                      ? `border-white/5 ${idx % 2 === 0 ? 'bg-gray-900' : 'bg-gray-900/50'} hover:bg-gray-800`
                      : `border-gray-100 ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'} hover:bg-gray-50`
                  }`}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center text-xl ${
                        isDark ? 'bg-gray-800' : 'bg-gray-100'
                      }`}>
                        {item.image ? (
                          <img
                            src={resolvePublicUrl(item.image)}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          item.category?.icon || '🍽️'
                        )}
                      </div>
                      <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                        {item.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className={`text-xs px-2 py-1 rounded-md ${
                      isDark ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {item.category?.icon} {item.category?.name || '-'}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-semibold text-red-400">
                    ${item.price.toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleToggle(item._id)}
                      className={`relative w-11 h-6 rounded-full transition-colors duration-300 focus:outline-none ${
                        item.isAvailable ? 'bg-emerald-500' : isDark ? 'bg-gray-700' : 'bg-gray-300'
                      }`}
                      title="Toggle availability"
                    >
                      <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-300 ${
                        item.isAvailable ? 'translate-x-5' : 'translate-x-0.5'
                      }`} />
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2 justify-end">
                      <Link
                        to={`/admin/items/${item._id}/edit`}
                        className={`p-2 rounded-lg transition ${
                          isDark ? 'text-gray-400 hover:text-blue-400 hover:bg-blue-900/20' : 'text-gray-500 hover:text-blue-600 hover:bg-blue-50'
                        }`}
                        title="Edit"
                      >
                        <PencilSquareIcon className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => handleDelete(item._id)}
                        className={`p-2 rounded-lg transition ${
                          isDark ? 'text-gray-400 hover:text-red-400 hover:bg-red-900/20' : 'text-gray-500 hover:text-red-600 hover:bg-red-50'
                        }`}
                        title="Delete"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
