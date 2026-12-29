import { useCallback, useEffect, useRef, useState } from 'react';
import { authFetch } from './authFetch';

// Fast in-memory cache + sessionStorage persistence for instant repeat renders
const memoryCache = new Map();
const inFlightRequests = new Map();
const listeners = new Map();

const DEFAULT_TTL = 2 * 60 * 1000; // 2 minutes fresh window
const STORAGE_PREFIX = 'ss_cache_v1:';

function readFromStorage(key) {
  try {
    const raw = sessionStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeToStorage(key, entry) {
  try {
    sessionStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(entry));
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

function removeFromStorage(key) {
  try {
    sessionStorage.removeItem(STORAGE_PREFIX + key);
  } catch {
    // ignore
  }
}

function notify(key) {
  const subs = listeners.get(key);
  if (subs) {
    const entry = memoryCache.get(key);
    subs.forEach((cb) => cb(entry?.data));
  }
}

export function getCachedData(key) {
  if (memoryCache.has(key)) {
    return memoryCache.get(key).data;
  }
  const stored = readFromStorage(key);
  if (stored && 'data' in stored) {
    memoryCache.set(key, stored);
    return stored.data;
  }
  return undefined;
}

export function isCacheFresh(key, ttl = DEFAULT_TTL) {
  const entry = memoryCache.get(key) || readFromStorage(key);
  if (!entry) return false;
  return Date.now() - entry.timestamp < ttl;
}

export function setCachedData(key, dataOrUpdater, { persist = true } = {}) {
  const prev = getCachedData(key);
  const nextData =
    typeof dataOrUpdater === 'function' ? dataOrUpdater(prev) : dataOrUpdater;
  const entry = { data: nextData, timestamp: Date.now() };
  memoryCache.set(key, entry);
  if (persist) writeToStorage(key, entry);
  notify(key);
  return nextData;
}

export function invalidateCache(keyOrPrefix) {
  if (!keyOrPrefix) return;
  for (const key of Array.from(memoryCache.keys())) {
    if (key === keyOrPrefix || key.startsWith(keyOrPrefix)) {
      memoryCache.delete(key);
      removeFromStorage(key);
      notify(key);
    }
  }
  try {
    for (let i = sessionStorage.length - 1; i >= 0; i--) {
      const k = sessionStorage.key(i);
      if (k && k.startsWith(STORAGE_PREFIX + keyOrPrefix)) {
        sessionStorage.removeItem(k);
      }
    }
  } catch {
    // ignore
  }
}

export function clearAllCache() {
  memoryCache.clear();
  inFlightRequests.clear();
  try {
    for (let i = sessionStorage.length - 1; i >= 0; i--) {
      const k = sessionStorage.key(i);
      if (k && k.startsWith(STORAGE_PREFIX)) {
        sessionStorage.removeItem(k);
      }
    }
  } catch {
    // ignore
  }
}

export function subscribeCache(key, cb) {
  if (!listeners.has(key)) listeners.set(key, new Set());
  listeners.get(key).add(cb);
  return () => {
    listeners.get(key)?.delete(cb);
  };
}

/**
 * Deduplicated cached fetch with stale-while-revalidate support.
 */
export async function fetchWithCache(
  key,
  fetcher,
  { ttl = DEFAULT_TTL, force = false, persist = true } = {}
) {
  const cached = getCachedData(key);
  if (!force && cached !== undefined && isCacheFresh(key, ttl)) {
    return cached;
  }

  if (!force && inFlightRequests.has(key)) {
    return inFlightRequests.get(key);
  }

  const promise = Promise.resolve()
    .then(fetcher)
    .then((data) => {
      setCachedData(key, data, { persist });
      return data;
    })
    .finally(() => {
      inFlightRequests.delete(key);
    });

  inFlightRequests.set(key, promise);
  return promise;
}

/**
 * React hook for stale-while-revalidate data fetching.
 * - Renders cached data immediately with 0ms delay (no spinner flash!)
 * - Shows skeleton ONLY when no cached data exists yet (`isInitialLoading`)
 * - Revalidates silently in the background (`isValidating`)
 * - Supports optimistic updates via `mutate(nextDataOrUpdater)`
 */
export function useCachedQuery(
  key,
  urlOrFetcher,
  {
    enabled = true,
    ttl = DEFAULT_TTL,
    persist = true,
    initialData = undefined,
    useAuth = true,
  } = {}
) {
  const cachedOnMount = key && enabled ? getCachedData(key) : undefined;
  const [data, setData] = useState(
    cachedOnMount !== undefined ? cachedOnMount : initialData
  );
  const [isInitialLoading, setIsInitialLoading] = useState(
    Boolean(enabled && key && cachedOnMount === undefined)
  );
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState(null);
  const mountedRef = useRef(true);
  const fetcherRef = useRef(urlOrFetcher);
  fetcherRef.current = urlOrFetcher;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Sync state when key changes or external mutation updates cache
  useEffect(() => {
    if (!key) return;
    const cached = getCachedData(key);
    if (cached !== undefined) {
      setData(cached);
      setIsInitialLoading(false);
    } else if (enabled) {
      setData(initialData);
      setIsInitialLoading(true);
    }

    return subscribeCache(key, (nextVal) => {
      if (mountedRef.current && nextVal !== undefined) {
        setData(nextVal);
        setIsInitialLoading(false);
      }
    });
  }, [key, enabled]);

  const executeFetch = useCallback(
    async (force = false) => {
      if (!enabled || !key) return undefined;

      const hasCached = getCachedData(key) !== undefined;
      if (!hasCached) setIsInitialLoading(true);
      setIsValidating(true);
      setError(null);

      try {
        const result = await fetchWithCache(
          key,
          async () => {
            const src = fetcherRef.current;
            if (typeof src === 'function') return src();
            const res = useAuth
              ? await authFetch(src, { method: 'GET' })
              : await fetch(src, { method: 'GET' });
            if (!res.ok) {
              throw new Error(`Request failed (${res.status})`);
            }
            return res.json();
          },
          { ttl, force, persist }
        );
        if (mountedRef.current) {
          setData(result);
        }
        return result;
      } catch (err) {
        if (mountedRef.current) {
          setError(err?.message || 'Failed to load data');
        }
        return undefined;
      } finally {
        if (mountedRef.current) {
          setIsInitialLoading(false);
          setIsValidating(false);
        }
      }
    },
    [enabled, key, ttl, persist, useAuth]
  );

  useEffect(() => {
    if (!enabled || !key) {
      setIsInitialLoading(false);
      return;
    }
    const cached = getCachedData(key);
    if (cached !== undefined && isCacheFresh(key, ttl)) {
      return;
    }
    executeFetch(false);
  }, [key, enabled, ttl, executeFetch]);

  const mutate = useCallback(
    (updater) => {
      if (!key) return;
      const next = setCachedData(key, updater, { persist });
      if (mountedRef.current) setData(next);
      return next;
    },
    [key, persist]
  );

  const refetch = useCallback(() => executeFetch(true), [executeFetch]);

  return { data, isInitialLoading, isValidating, error, mutate, refetch };
}
