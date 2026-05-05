/**
 * Absolute URLs pass through. API-relative paths (`/uploads/...`, `/menu-images/...`)
 * become absolute when `VITE_API_URL` points at a separate backend (production).
 */
export function resolvePublicUrl(path) {
  if (!path || !String(path).trim()) return '';
  const p = String(path).trim();
  if (/^(https?:|blob:|data:)/i.test(p)) return p;

  const raw = import.meta.env.VITE_API_URL?.trim();
  if (!raw) return p;

  const origin = raw.replace(/\/?api\/?$/i, '').replace(/\/$/, '');
  const pathPart = p.startsWith('/') ? p : `/${p}`;
  return `${origin}${pathPart}`;
}
