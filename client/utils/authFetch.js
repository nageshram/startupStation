import { trackBackendRequest } from './backendStatus';

let isRefreshing = false;
let refreshPromise = null;
const BASE_URL = import.meta.env.VITE_API_URL;

export async function authFetch(url, options = {}) {
  const link = `${BASE_URL}${url.startsWith('/') ? url : '/' + url}`;

  let res = await trackBackendRequest(() =>
    fetch(link, { ...options, credentials: 'include' })
  );

  // If access token expired, try to refresh once and share the promise across concurrent requests
  if (res.status === 401) {
    if (!isRefreshing) {
      isRefreshing = true;
      refreshPromise = fetch(`${BASE_URL}/api/auth/refresh-token`, {
        method: 'POST',
        credentials: 'include',
      })
        .then((r) => r.ok)
        .catch(() => false)
        .finally(() => {
          isRefreshing = false;
        });
    }
    const refreshed = await refreshPromise;
    if (refreshed) {
      res = await fetch(link, { ...options, credentials: 'include' });
    }
  }
  return res;
}
