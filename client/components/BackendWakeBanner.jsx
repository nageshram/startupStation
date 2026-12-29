import React, { useEffect, useState } from 'react';
import { Moon, Sparkles, CheckCircle2, RefreshCw, X, AlertCircle } from 'lucide-react';
import {
  subscribeBackendStatus,
  warmUpBackendOnce,
  dismissBackendBanner,
  retryWakeBackend,
} from '../utils/backendStatus';

const formatTimer = (totalSec) => {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

const BackendWakeBanner = () => {
  const [status, setStatus] = useState({
    status: 'idle',
    elapsedSec: 0,
    attempts: 0,
  });

  useEffect(() => {
    const unsubscribe = subscribeBackendStatus(setStatus);
    warmUpBackendOnce();
    return unsubscribe;
  }, []);

  if (status.status === 'idle') return null;

  // Typical Render free-tier cold start takes ~35–55 seconds
  const progressPct = Math.min(95, Math.round((status.elapsedSec / 50) * 100));

  if (status.status === 'awake') {
    return (
      <div className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-auto z-[100] fade-in">
        <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-emerald-600 text-white shadow-xl shadow-emerald-600/25 border border-emerald-400/40">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <div className="text-sm font-semibold">
            Server is awake &amp; ready!
          </div>
          <button
            onClick={dismissBackendBanner}
            className="ml-1 p-1 rounded-full hover:bg-white/20 transition cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  if (status.status === 'error') {
    return (
      <div className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[390px] z-[100] fade-in">
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl border border-rose-200 shadow-2xl p-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <AlertCircle className="w-5 h-5" />
              </span>
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  Server is taking longer than usual
                </h4>
                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                  Our Render backend didn&apos;t respond after 2 minutes. Please check your connection or retry waking it up.
                </p>
              </div>
            </div>
            <button
              onClick={dismissBackendBanner}
              className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex justify-end gap-2">
            <button
              onClick={dismissBackendBanner}
              className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
            >
              Dismiss
            </button>
            <button
              onClick={retryWakeBackend}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-violet-600 to-pink-600 hover:opacity-95 transition cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry Wake-Up
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Sleeping / Waking up state with live timer
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[400px] z-[100] fade-in"
    >
      <div className="relative overflow-hidden bg-slate-900/95 backdrop-blur-xl text-white rounded-3xl border border-violet-400/30 shadow-2xl shadow-violet-950/50 p-4 sm:p-5">
        <div
          aria-hidden="true"
          className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-pink-500/20 blur-2xl pointer-events-none"
        />

        <div className="relative flex items-start gap-3.5">
          <div className="relative shrink-0">
            <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-600 to-pink-600 flex items-center justify-center shadow-lg shadow-pink-500/30">
              <Moon className="w-5 h-5 text-white animate-pulse" />
            </span>
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-400 text-slate-900 flex items-center justify-center">
              <Sparkles className="w-2.5 h-2.5" />
            </span>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-white leading-tight">
                Backend is on sleep — waking it up!
              </h4>
              <button
                onClick={dismissBackendBanner}
                className="p-1 text-slate-400 hover:text-white rounded-lg transition cursor-pointer shrink-0"
                aria-label="Dismiss wake-up banner"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              Our backend is hosted on Render and spins down when idle. I&apos;m waking it up right now — usually takes 30–50 seconds.
            </p>

            {/* Live Timer + Progress Bar */}
            <div className="mt-3 space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-violet-300 font-medium">
                  Waking server{status.attempts > 0 ? ` · ping #${status.attempts}` : '...'}
                </span>
                <span className="font-mono font-bold text-amber-300 bg-white/10 px-2 py-0.5 rounded-full">
                  {formatTimer(status.elapsedSec)}
                </span>
              </div>
              <div className="w-full h-1.5 bg-white/15 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-400 via-pink-400 to-amber-300 transition-all duration-700"
                  style={{ width: `${Math.max(8, progressPct)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BackendWakeBanner;
