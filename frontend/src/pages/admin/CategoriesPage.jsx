import { useEffect, useState } from 'react';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../../api';
import { useTheme } from '../../context/ThemeContext';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';
import toast from 'react-hot-toast';
import { PencilSquareIcon, TrashIcon, CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';

const ICONS = ['🍽️', '🥤', '🍰', '🍔', '🍕', '🥗', '🍣', '☕', '🧁', '🍷'];

export default function CategoriesPage() {
  const { isDark } = useTheme();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newForm, setNewForm] = useState({ name: '', icon: '🍽️', description: '' });
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    document.title = 'Categories — Tasty Admin';
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await getCategories();
      setCategories(res.data.data || []);
    } catch {
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newForm.name.trim()) { toast.error('Name is required'); return; }
    setSaving(true);
    try {
      const res = await createCategory(newForm);
      setCategories((prev) => [...prev, res.data.data]);
      setNewForm({ name: '', icon: '🍽️', description: '' });
      toast.success('Category created!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create category');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (cat) => {
    setEditingId(cat._id);
    setEditForm({ name: cat.name, icon: cat.icon, description: cat.description });
  };

  const handleUpdate = async (id) => {
    try {
      const res = await updateCategory(id, editForm);
      setCategories((prev) => prev.map((c) => (c._id === id ? res.data.data : c)));
      setEditingId(null);
      toast.success('Category updated!');
    } catch {
      toast.error('Failed to update category');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await deleteCategory(id);
      setCategories((prev) => prev.filter((c) => c._id !== id));
      toast.success('Category deleted');
    } catch {
      toast.error('Failed to delete category');
    }
  };

  return (
    <div className="max-w-3xl">
      <div className="mb-8">
        <h1 className={`text-3xl font-bold font-display ${isDark ? 'text-white' : 'text-gray-900'}`}>
          Categories
        </h1>
        <p className={`mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          Manage food categories for your menu
        </p>
      </div>

      {/* Create Form */}
      <div className={`p-6 rounded-2xl border mb-8 ${isDark ? 'bg-gray-900 border-white/8' : 'bg-white border-gray-200 shadow-sm'}`}>
        <h2 className={`font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>Add New Category</h2>
        <form onSubmit={handleCreate} className="flex flex-wrap gap-3 items-end">
          {/* Icon picker */}
          <div>
            <label className={`block text-xs font-medium mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Icon</label>
            <select
              value={newForm.icon}
              onChange={(e) => setNewForm({ ...newForm, icon: e.target.value })}
              className="input-field w-24 text-xl"
            >
              {ICONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
            </select>
          </div>
          <div className="flex-1 min-w-32">
            <label className={`block text-xs font-medium mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Name *</label>
            <input
              type="text"
              value={newForm.name}
              onChange={(e) => setNewForm({ ...newForm, name: e.target.value })}
              placeholder="Category name"
              className="input-field"
            />
          </div>
          <div className="flex-1 min-w-32">
            <label className={`block text-xs font-medium mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Description</label>
            <input
              type="text"
              value={newForm.description}
              onChange={(e) => setNewForm({ ...newForm, description: e.target.value })}
              placeholder="Optional"
              className="input-field"
            />
          </div>
          <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">
            {saving ? 'Adding...' : '➕ Add'}
          </button>
        </form>
      </div>

      {/* List */}
      {loading ? (
        <LoadingSpinner />
      ) : categories.length === 0 ? (
        <EmptyState icon="📁" title="No categories" desc="Add your first category above" />
      ) : (
        <div className="space-y-3">
          {categories.map((cat) => (
            <div
              key={cat._id}
              className={`flex items-center gap-4 p-4 rounded-2xl border transition ${
                isDark ? 'bg-gray-900 border-white/8 hover:border-white/15' : 'bg-white border-gray-200 shadow-sm hover:border-gray-300'
              }`}
            >
              {editingId === cat._id ? (
                <>
                  <select
                    value={editForm.icon}
                    onChange={(e) => setEditForm({ ...editForm, icon: e.target.value })}
                    className="input-field w-20 text-xl"
                  >
                    {ICONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
                  </select>
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="input-field flex-1"
                    placeholder="Name"
                  />
                  <button onClick={() => handleUpdate(cat._id)} className="p-2 text-emerald-400 hover:bg-emerald-900/20 rounded-lg transition">
                    <CheckIcon className="w-5 h-5" />
                  </button>
                  <button onClick={() => setEditingId(null)} className="p-2 text-gray-400 hover:bg-gray-800 rounded-lg transition">
                    <XMarkIcon className="w-5 h-5" />
                  </button>
                </>
              ) : (
                <>
                  <span className="text-3xl">{cat.icon}</span>
                  <div className="flex-1">
                    <div className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{cat.name}</div>
                    {cat.description && <div className={`text-xs mt-0.5 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>{cat.description}</div>}
                  </div>
                  <button onClick={() => startEdit(cat)} className={`p-2 rounded-lg transition ${isDark ? 'text-gray-400 hover:text-blue-400 hover:bg-blue-900/20' : 'text-gray-500 hover:text-blue-600 hover:bg-blue-50'}`}>
                    <PencilSquareIcon className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(cat._id)} className={`p-2 rounded-lg transition ${isDark ? 'text-gray-400 hover:text-red-400 hover:bg-red-900/20' : 'text-gray-500 hover:text-red-600 hover:bg-red-50'}`}>
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
