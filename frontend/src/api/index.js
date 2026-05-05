import axios from 'axios';

/** Dev: Vite proxies `/api`. Production (Vercel): set `VITE_API_URL` to your hosted API, e.g. https://your-api.railway.app/api */
const apiBase = (() => {
  const v = import.meta.env.VITE_API_URL;
  if (v && String(v).trim()) return String(v).trim().replace(/\/$/, '');
  return '/api';
})();

const api = axios.create({
  baseURL: apiBase,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('meal_admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 globally — clear token and redirect
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('meal_admin_token');
      localStorage.removeItem('meal_admin_user');
      if (window.location.pathname.startsWith('/admin') &&
          window.location.pathname !== '/admin/login') {
        window.location.href = '/admin/login';
      }
    }
    return Promise.reject(err);
  }
);

// ─── Auth ─────────────────────────────────────────────────────────
export const loginAdmin = (data) => api.post('/auth/login', data);
export const getMe = () => api.get('/auth/me');

// ─── Categories ───────────────────────────────────────────────────
export const getCategories = () => api.get('/categories');
export const createCategory = (data) => api.post('/categories', data);
export const updateCategory = (id, data) => api.put(`/categories/${id}`, data);
export const deleteCategory = (id) => api.delete(`/categories/${id}`);

// ─── Menu Items ───────────────────────────────────────────────────
export const getMenuItems = (params) => api.get('/menu', { params });
export const getMenuItem = (id) => api.get(`/menu/${id}`);
export const createMenuItem = (formData) =>
  api.post('/menu', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const updateMenuItem = (id, formData) =>
  api.put(`/menu/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const deleteMenuItem = (id) => api.delete(`/menu/${id}`);
export const toggleItemAvailability = (id) => api.patch(`/menu/${id}/availability`);

// ─── Contact ──────────────────────────────────────────────────────
export const submitContact = (data) => api.post('/contact', data);
export const getContacts = () => api.get('/contact');
export const markContactRead = (id) => api.patch(`/contact/${id}/read`);

export default api;
