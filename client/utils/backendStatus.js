const BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
const HEALTH_ENDPOINT = BASE_URL ? `${BASE_URL}/api/health` : '';

// Threshold before assuming Render free-tier backend is spinning up from sleep
const SLEEP_THRESHOLD_MS = 2800;
const PING_INTERVAL_MS = 3500;
const PING_TIMEOUT_MS = 8000;
const MAX_WAIT_MS = 120000; // Stop auto-pinging after 2 minutes

const state = {
  status: 'idle', // 'idle' | 'sleeping' | 'awake' | 'error'
  startedAt: null,
  elapsedSec: 0,
  attempts: 0,
  activeSlowCount: 0,
};

const listeners = new Set();
let elapsedTimer = null;
let pingTimer = null;
let hideTimer = null;
let pingInFlight = false;
let initialPingDone = false;

function emit() {
  const snapshot = { ...state };
  listeners.forEach((cb) => cb(snapshot));
}

export function subscribeBackendStatus(cb) {
  listeners.add(cb);
  cb({ ...state });
  return () => listeners.delete(cb);
}

function stopTimers() {
  if (elapsedTimer) {
    clearInterval(elapsedTimer);
    elapsedTimer = null;
  }
  if (pingTimer) {
    clearTimeout(pingTimer);
    pingTimer = null;
  }
}

function startElapsedCounter() {
  if (elapsedTimer) return;
  elapsedTimer = setInterval(() => {
    if (state.status !== 'sleeping' || !state.startedAt) return;
    state.elapsedSec = Math.max(0, Math.floor((Date.now() - state.startedAt) / 1000));
    emit();
    if (Date.now() - state.startedAt >= MAX_WAIT_MS) {
      stopTimers();
      state.status = 'error';
      emit();
    }
  }, 1000);
}

async function runWakePing() {
  if (state.status !== 'sleeping' || pingInFlight || !BASE_URL) return;
  if (state.startedAt && Date.now() - state.startedAt >= MAX_WAIT_MS) {
    stopTimers();
    state.status = 'error';
    emit();
    return;
  }

  pingInFlight = true;
  state.attempts += 1;
  emit();

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), PING_TIMEOUT_MS);

  try {
    const res = await fetch(HEALTH_ENDPOINT, {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
    });
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      markBackendAwake();
    } else if (state.status === 'sleeping') {
      pingTimer = setTimeout(runWakePing, PING_INTERVAL_MS);
    }
  } catch {
    if (state.status === 'sleeping') {
      pingTimer = setTimeout(runWakePing, PING_INTERVAL_MS);
    }
  } finally {
    clearTimeout(timeoutId);
    pingInFlight = false;
  }
}

export function markBackendSleeping(customStartedAt) {
  if (hideTimer) {
    clearTimeout(hideTimer);
    hideTimer = null;
  }
  if (state.status === 'sleeping') return;

  state.status = 'sleeping';
  state.startedAt = customStartedAt || Date.now();
  state.elapsedSec = Math.max(0, Math.floor((Date.now() - state.startedAt) / 1000));
  state.attempts = 0;
  emit();

  startElapsedCounter();
  if (!pingTimer) {
    pingTimer = setTimeout(runWakePing, 1200);
  }
}

export function markBackendAwake() {
  const wasSleeping = state.status === 'sleeping' || state.status === 'error';
  stopTimers();
  state.activeSlowCount = 0;

  if (wasSleeping) {
    state.status = 'awake';
    emit();
    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      state.status = 'idle';
      state.startedAt = null;
      state.elapsedSec = 0;
      state.attempts = 0;
      emit();
    }, 3000);
  } else if (state.status !== 'idle') {
    state.status = 'idle';
    state.startedAt = null;
    state.elapsedSec = 0;
    state.attempts = 0;
    emit();
  }
}

export function dismissBackendBanner() {
  stopTimers();
  if (hideTimer) {
    clearTimeout(hideTimer);
    hideTimer = null;
  }
  state.status = 'idle';
  state.startedAt = null;
  state.elapsedSec = 0;
  state.attempts = 0;
  emit();
}

export function retryWakeBackend() {
  state.startedAt = Date.now();
  state.elapsedSec = 0;
  state.attempts = 0;
  state.status = 'sleeping';
  emit();
  startElapsedCounter();
  runWakePing();
}

/**
 * Wraps any fetch call to detect a sleeping Render backend.
 * - If the request takes longer than SLEEP_THRESHOLD_MS, activates the wake-up timer banner.
 * - If a network error occurs (e.g. cold-start connection reset), activates the wake-up banner.
 * - As soon as the server responds (any HTTP status), marks the backend awake.
 */
export async function trackBackendRequest(fetchFn) {
  const reqStart = Date.now();
  let triggeredSleep = false;

  const timer = setTimeout(() => {
    triggeredSleep = true;
    state.activeSlowCount += 1;
    markBackendSleeping(reqStart);
  }, SLEEP_THRESHOLD_MS);

  try {
    const res = await fetchFn();
    clearTimeout(timer);
    if (triggeredSleep) {
      state.activeSlowCount = Math.max(0, state.activeSlowCount - 1);
    }
    markBackendAwake();
    return res;
  } catch (err) {
    clearTimeout(timer);
    if (err?.name !== 'AbortError') {
      markBackendSleeping(reqStart);
    }
    throw err;
  }
}

/**
 * Silently pings the Render backend once when the app opens so it starts waking up immediately.
 */
export function warmUpBackendOnce() {
  if (initialPingDone || !HEALTH_ENDPOINT) return;
  initialPingDone = true;
  trackBackendRequest(() =>
    fetch(HEALTH_ENDPOINT, { method: 'GET', cache: 'no-store' }).then((res) => {
      if (!res.ok) throw new Error(`Health check failed (${res.status})`);
      return res;
    })
  ).catch(() => {
    // Banner already handles waking state automatically
  });
}
