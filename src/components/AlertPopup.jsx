import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, X, Volume2, ArrowRight } from 'lucide-react';
import { useCrowd } from '../context/CrowdContext';

export function AlertPopup() {
  const { popupAlert, acknowledgeAlert, dismissPopup, settings } = useCrowd();

  if (!popupAlert) return null;

  return (
    <div
      className="fixed right-4 bottom-4 left-4 z-50 sm:left-auto sm:w-[400px]"
      role="alertdialog"
      aria-live="assertive"
      aria-label="Overcrowding Alert"
    >
      <div className="animate-slide-in-up zone-alert-pulse overflow-hidden rounded-2xl border border-rose-500/60 bg-slate-950/95 shadow-2xl shadow-rose-950/60 backdrop-blur-xl">
        {/* Top warning bar */}
        <div className="flex items-center justify-between border-b border-rose-500/30 bg-rose-500/15 px-4 py-2.5">
          <div className="flex items-center gap-2 text-rose-300">
            <AlertTriangle className="h-4 w-4 animate-pulse text-rose-400" />
            <span className="font-mono text-xs font-bold tracking-wider uppercase">
              Critical Overcrowding Alert
            </span>
          </div>
          <div className="flex items-center gap-2">
            {settings.soundEnabled && (
              <Volume2
                className="h-3.5 w-3.5 text-rose-300/80"
                title="Sound alert triggered"
              />
            )}
            <button
              onClick={dismissPopup}
              className="rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
              aria-label="Dismiss popup"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-white">
                {popupAlert.zoneName} Zone
              </h3>
              <p className="mt-1 text-sm text-slate-300">{popupAlert.message}</p>
            </div>
            <div className="shrink-0 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-1.5 text-center">
              <div className="font-mono text-lg font-bold text-rose-300 tabular-nums">
                {popupAlert.density.toFixed(0)}%
              </div>
              <div className="font-mono text-[10px] text-rose-200/80 uppercase">
                Density
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-3 font-mono text-[11px] text-slate-400">
            <span>Time: {popupAlert.timeLabel}</span>
            <span>•</span>
            <span>Source: {popupAlert.source}</span>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              onClick={() => acknowledgeAlert(popupAlert.id)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-rose-500 px-3.5 py-2 text-xs font-semibold text-white shadow-lg shadow-rose-500/25 transition hover:bg-rose-400"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Acknowledge Alert
            </button>
            <Link
              to="/alerts"
              onClick={dismissPopup}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-cyan-500/50 hover:text-cyan-300"
            >
              View Alerts
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
