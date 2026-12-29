const BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
const IMAGEKIT_ENDPOINT = (import.meta.env.VITE_IMAGEKIT_URL_ENDPOINT || '').replace(/\/+$/, '');

// Lightweight inline SVG fallbacks so broken images never trigger extra network 404s or flicker
export const DEFAULT_AVATAR =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'%3E%3Crect width='128' height='128' rx='64' fill='%23ede9fe'/%3E%3Ccircle cx='64' cy='48' r='22' fill='%238b5cf6'/%3E%3Cpath d='M24 114c4-22 20-34 40-34s36 12 40 34' fill='%237c3aed'/%3E%3C/svg%3E";

export const DEFAULT_STARTUP_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 320'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23f3e8ff'/%3E%3Cstop offset='100%25' stop-color='%23fce7f3'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='600' height='320' fill='url(%23g)'/%3E%3Cg fill='none' stroke='%239333ea' stroke-width='6' stroke-linecap='round' stroke-linejoin='round' opacity='0.65' transform='translate(250,95)'%3E%3Cpath d='M50 0c24 22 36 52 36 86l-36-18-36 18C14 52 26 22 50 0z'/%3E%3Ccircle cx='50' cy='42' r='10'/%3E%3Cpath d='M36 96l14 26 14-26'/%3E%3C/g%3E%3Ctext x='300' y='265' font-family='system-ui,sans-serif' font-size='22' font-weight='600' fill='%236b21a8' text-anchor='middle' opacity='0.7'%3EStartup Station%3C/text%3E%3C/svg%3E";

const isFullUrl = (value) =>
  typeof value === 'string' &&
  (value.startsWith('http://') ||
    value.startsWith('https://') ||
    value.startsWith('data:') ||
    value.startsWith('blob:'));

const isPlaceholderName = (value) =>
  !value ||
  typeof value !== 'string' ||
  value === 'default.jpg' ||
  value === 'default_startup.jpg' ||
  value === '/default.jpg';

/**
 * Resolves a stored photo value (ImageKit URL, full URL, or legacy filename) into a displayable URL.
 * Supports optional ImageKit transformation string (e.g. "w-400,h-400,fo-auto,f-auto,q-80").
 */
export function resolveImageUrl(value, folder = 'profile_pics', transform = '') {
  const fallback = folder === 'startup_pics' ? DEFAULT_STARTUP_IMAGE : DEFAULT_AVATAR;
  if (isPlaceholderName(value)) return fallback;

  const trimmed = value.trim();

  if (isFullUrl(trimmed)) {
    if (transform && trimmed.includes('ik.imagekit.io') && !trimmed.includes('tr=')) {
      const separator = trimmed.includes('?') ? '&' : '?';
      return `${trimmed}${separator}tr=${transform}`;
    }
    return trimmed;
  }

  // If ImageKit endpoint is configured on the client, build direct CDN URL for legacy filenames
  if (IMAGEKIT_ENDPOINT) {
    const cleanName = trimmed.replace(/^\/+/, '');
    const trPart = transform ? `?tr=${transform}` : '';
    return `${IMAGEKIT_ENDPOINT}/${folder}/${encodeURIComponent(cleanName)}${trPart}`;
  }

  // Otherwise fall back to the backend redirect endpoint (which redirects to ImageKit)
  if (BASE_URL) {
    return `${BASE_URL}/api/upload/${folder}/${encodeURIComponent(trimmed)}`;
  }

  return fallback;
}

export const getAvatarUrl = (value, size = 160) =>
  resolveImageUrl(value, 'profile_pics', `w-${size},h-${size},fo-face,c-maintain_ratio,f-auto,q-80`);

export const getStartupImageUrl = (value, width = 800, height = 450) =>
  resolveImageUrl(value, 'startup_pics', `w-${width},h-${height},c-at_max,f-auto,q-80`);
