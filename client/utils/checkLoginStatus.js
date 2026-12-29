import { authFetch } from './authFetch';
import { fetchWithCache, invalidateCache } from './dataCache';

const AUTH_CACHE_KEY = 'auth:status';

export async function checkLoginStatus(force = false) {
  try {
    const loggedIn = await fetchWithCache(
      AUTH_CACHE_KEY,
      async () => {
        const res = await authFetch('/api/auth/login-status', { method: 'GET' });
        if (!res.ok) return false;
        const data = await res.json();
        return Boolean(data?.loggedIn);
      },
      { ttl: 60 * 1000, force, persist: true }
    );
    return loggedIn;
  } catch {
    return false;
  }
}

export function clearLoginStatusCache() {
  invalidateCache(AUTH_CACHE_KEY);
}
