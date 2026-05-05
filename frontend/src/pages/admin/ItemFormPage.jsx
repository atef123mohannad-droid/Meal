import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getMenuItem, createMenuItem, updateMenuItem, getCategories } from '../../api';
import { useTheme } from '../../context/ThemeContext';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import toast from 'react-hot-toast';
import { PhotoIcon } from '@heroicons/react/24/outline';
import { resolvePublicUrl } from '../../lib/resolvePublicUrl';

const INIT_FORM = {
  name: '', description: '', price: '', category: '',
  isAvailable: true, isFeatured: false, tags: '', preparationTime: '15', calories: '',
};

export default function ItemFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const [form, setForm] = useState(INIT_FORM);
  const [categories, setCategories] = useState([]);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    document.title = `${isEdit ? 'Edit' : 'Add'} Item — Tasty Admin`;
    getCategories()
      .then((res) => setCategories(res.data.data || []))
      .catch(console.error);

    if (isEdit) {
      getMenuItem(id)
        .then((res) => {
          const item = res.data.data;
          setForm({
            name: item.name,
            description: item.description,
            price: item.price.toString(),
            category: item.category?._id || '',
            isAvailable: item.isAvailable,
            isFeatured: item.isFeatured,
            tags: (item.tags || []).join(', '),
            preparationTime: item.preparationTime?.toString() || '15',
            calories: item.calories?.toString() || '',
          });
          if (item.image) setImagePreview(item.image);
        })
        .catch(() => toast.error('Failed to load item'))
        .finally(() => setFetching(false));
    }
  }, [id, isEdit]);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.description.trim()) e.description = 'Description is required';
    if (!form.price || isNaN(Number(form.price)) || Number(form.price) < 0) e.price = 'Valid price is required';
    if (!form.category) e.category = 'Category is required';
    return e;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (imageFile) fd.append('image', imageFile);

    try {
      if (isEdit) {
        await updateMenuItem(id, fd);
        toast.success('Item updated!');
      } else {
        await createMenuItem(fd);
        toast.success('Item created!');
      }
      navigate('/admin/items');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save item');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <LoadingSpinner />;

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className={`text-3xl font-bold font-display ${isDark ? 'text-white' : 'text-gray-900'}`}>
          {isEdit ? 'Edit Menu Item' : 'Add New Item'}
        </h1>
        <p className={`mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          {isEdit ? 'Update details for this item.' : 'Fill in the details to add a new menu item.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Image Upload */}
        <div>
          <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
            Item Image
          </label>
          <div
            className={`relative border-2 border-dashed rounded-2xl overflow-hidden transition ${
              isDark ? 'border-gray-700 hover:border-red-600' : 'border-gray-300 hover:border-red-400'
            }`}
          >
            {imagePreview ? (
              <div className="relative h-48">
                <img
                  src={resolvePublicUrl(imagePreview)}
                  alt="Preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition">
                  <p className="text-white text-sm">Click to change image</p>
                </div>
              </div>
            ) : (
              <div className="h-48 flex flex-col items-center justify-center gap-3">
                <PhotoIcon className={`w-12 h-12 ${isDark ? 'text-gray-600' : 'text-gray-400'}`} />
                <p className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                  Click to upload image
                </p>
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleImage}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>
        </div>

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
            placeholder="e.g. Grilled Salmon"
            className={`input-field ${errors.name ? 'border-red-500' : ''}`}
          />
          {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
        </div>

        {/* Description */}
        <div>
          <label className={`block text-sm font-medium mb-1.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
            Description *
          </label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={3}
            placeholder="Describe the dish..."
            className={`input-field resize-none ${errors.description ? 'border-red-500' : ''}`}
          />
          {errors.description && <p className="text-red-400 text-xs mt-1">{errors.description}</p>}
        </div>

        {/* Price & Category */}
        <div className="grid grid-cols-2 gap-5">
          <div>
            <label className={`block text-sm font-medium mb-1.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Price ($) *
            </label>
            <input
              type="number"
              name="price"
              value={form.price}
              onChange={handleChange}
              min="0"
              step="0.01"
              placeholder="0.00"
              className={`input-field ${errors.price ? 'border-red-500' : ''}`}
            />
            {errors.price && <p className="text-red-400 text-xs mt-1">{errors.price}</p>}
          </div>

          <div>
            <label className={`block text-sm font-medium mb-1.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Category *
            </label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              className={`input-field ${errors.category ? 'border-red-500' : ''}`}
            >
              <option value="">Select category</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.icon} {cat.name}
                </option>
              ))}
            </select>
            {errors.category && <p className="text-red-400 text-xs mt-1">{errors.category}</p>}
          </div>
        </div>

        {/* Prep Time & Calories */}
        <div className="grid grid-cols-2 gap-5">
          <div>
            <label className={`block text-sm font-medium mb-1.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Prep Time (min)
            </label>
            <input
              type="number"
              name="preparationTime"
              value={form.preparationTime}
              onChange={handleChange}
              min="1"
              placeholder="15"
              className="input-field"
            />
          </div>
          <div>
            <label className={`block text-sm font-medium mb-1.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Calories (kcal)
            </label>
            <input
              type="number"
              name="calories"
              value={form.calories}
              onChange={handleChange}
              min="0"
              placeholder="Optional"
              className="input-field"
            />
          </div>
        </div>

        {/* Tags */}
        <div>
          <label className={`block text-sm font-medium mb-1.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
            Tags (comma-separated)
          </label>
          <input
            type="text"
            name="tags"
            value={form.tags}
            onChange={handleChange}
            placeholder="e.g. grilled, healthy, popular"
            className="input-field"
          />
        </div>

        {/* Toggles */}
        <div className="flex gap-8">
          {[
            { name: 'isAvailable', label: 'Available' },
            { name: 'isFeatured', label: 'Featured' },
          ].map((toggle) => (
            <label key={toggle.name} className="flex items-center gap-3 cursor-pointer group">
              <div className={`relative w-11 h-6 rounded-full transition-colors duration-300 ${
                form[toggle.name] ? 'bg-red-600' : isDark ? 'bg-gray-700' : 'bg-gray-300'
              }`}>
                <input
                  type="checkbox"
                  name={toggle.name}
                  checked={form[toggle.name]}
                  onChange={handleChange}
                  className="sr-only"
                />
                <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-300 ${
                  form[toggle.name] ? 'translate-x-5' : 'translate-x-0.5'
                }`} />
              </div>
              <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                {toggle.label}
              </span>
            </label>
          ))}
        </div>

        {/* Buttons */}
        <div className="flex gap-4 pt-4">
          <button
            type="button"
            onClick={() => navigate('/admin/items')}
            className="btn-outline flex-1 justify-center"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary flex-1 justify-center disabled:opacity-60"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Saving...
              </>
            ) : (
              isEdit ? '✓ Update Item' : '➕ Create Item'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
