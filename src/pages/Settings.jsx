import React, { useEffect, useState } from 'react';
import {
  Save,
  RotateCcw,
  Volume2,
  CheckCircle2,
  Database,
  Sliders,
} from 'lucide-react';
import { useCrowd } from '../context/CrowdContext';
import { playAlertSound } from '../utils/audioAlert';
import { clamp } from '../utils/density';

export default function Settings() {
  const { zones, settings, updateSettings, resetSettings } = useCrowd();
  const [draft, setDraft] = useState(() => structuredClone(settings));
  const [savedNotice, setSavedNotice] = useState('');

  useEffect(() => {
    setDraft(structuredClone(settings));
  }, [settings]);

  const updateZoneField = (zoneId, field, rawValue) => {
    const val = Number(rawValue);
    setDraft((prev) => {
      const current = { ...prev.zones[zoneId] };
      if (field === 'capacity') {
        current.capacity = clamp(Number.isFinite(val) ? Math.round(val) : 10, 5, 10000);
      } else if (field === 'warningThreshold') {
        const clampedWarn = clamp(Number.isFinite(val) ? Math.round(val) : 60, 10, 90);
        current.warningThreshold = clampedWarn;
        if (current.alertThreshold <= clampedWarn + 4) {
          current.alertThreshold = clamp(clampedWarn + 5, 15, 100);
        }
      } else if (field === 'alertThreshold') {
        current.alertThreshold = clamp(
          Number.isFinite(val) ? Math.round(val) : 85,
          current.warningThreshold + 5,
          100
        );
      }
      return {
        ...prev,
        zones: {
          ...prev.zones,
          [zoneId]: current,
        },
      };
    });
    setSavedNotice('');
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateSettings(draft);
    setSavedNotice('Settings saved and applied live to all zones.');
    setTimeout(() => setSavedNotice(''), 5000);
  };

  const handleReset = () => {
    resetSettings();
    setSavedNotice('Default capacities and thresholds restored.');
    setTimeout(() => setSavedNotice(''), 5000);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 pb-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-white sm:text-2xl">
            Zone &amp; Alert Settings
          </h2>
          <p className="text-xs text-slate-400 sm:text-sm">
            Configure maximum capacity and warning/critical density thresholds for each monitored zone.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:border-cyan-500/40 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Defaults
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-cyan-500/20 transition hover:from-cyan-400 hover:to-blue-500"
          >
            <Save className="h-3.5 w-3.5" />
            Save Changes
          </button>
        </div>
      </div>

      {/* Saved Confirmation Banner */}
      {savedNotice && (
        <div
          role="status"
          aria-live="polite"
          className="animate-slide-in-up flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-3 text-sm font-medium text-emerald-200"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          {savedNotice}
        </div>
      )}

      {/* Per-Zone Capacity & Threshold Cards */}
      <section className="grid gap-5 md:grid-cols-2">
        {zones.map((zone) => {
          const cfg = draft.zones[zone.id] || {
            capacity: zone.capacity,
            warningThreshold: zone.warningThreshold,
            alertThreshold: zone.alertThreshold,
          };

          const greenWidth = cfg.warningThreshold;
          const yellowWidth = Math.max(0, cfg.alertThreshold - cfg.warningThreshold);
          const redWidth = Math.max(0, 100 - cfg.alertThreshold);

          return (
            <div key={zone.id} className="control-card rounded-2xl p-5 space-y-5">
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-mono text-[10px] tracking-wider text-cyan-400 uppercase">
                    {zone.code}
                  </span>
                  <h3 className="text-lg font-bold text-white">{zone.name}</h3>
                  <p className="text-xs text-slate-400">{zone.description}</p>
                </div>
                <span className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-300">
                  Now: {zone.count}
                </span>
              </div>

              {/* Capacity Input */}
              <div className="space-y-1.5">
                <label
                  htmlFor={`cap-${zone.id}`}
                  className="flex items-center justify-between text-xs font-medium text-slate-300"
                >
                  <span>Maximum Capacity (people)</span>
                  <span className="font-mono text-cyan-300">{cfg.capacity}</span>
                </label>
                <input
                  id={`cap-${zone.id}`}
                  type="number"
                  min={5}
                  max={10000}
                  value={cfg.capacity}
                  onChange={(e) => updateZoneField(zone.id, 'capacity', e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 font-mono text-sm text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>

              {/* Warning Threshold */}
              <div className="space-y-1.5">
                <label
                  htmlFor={`warn-${zone.id}`}
                  className="flex items-center justify-between text-xs font-medium text-slate-300"
                >
                  <span>Moderate Threshold (Yellow)</span>
                  <span className="font-mono text-amber-400">
                    {cfg.warningThreshold}% ({Math.round((cfg.capacity * cfg.warningThreshold) / 100)} people)
                  </span>
                </label>
                <input
                  id={`warn-${zone.id}`}
                  type="range"
                  min={10}
                  max={85}
                  value={cfg.warningThreshold}
                  onChange={(e) =>
                    updateZoneField(zone.id, 'warningThreshold', e.target.value)
                  }
                  className="w-full accent-amber-400"
                />
              </div>

              {/* Critical Alert Threshold */}
              <div className="space-y-1.5">
                <label
                  htmlFor={`alert-${zone.id}`}
                  className="flex items-center justify-between text-xs font-medium text-slate-300"
                >
                  <span>Alert Threshold (Red)</span>
                  <span className="font-mono text-rose-400">
                    {cfg.alertThreshold}% ({Math.round((cfg.capacity * cfg.alertThreshold) / 100)} people)
                  </span>
                </label>
                <input
                  id={`alert-${zone.id}`}
                  type="range"
                  min={Math.min(95, cfg.warningThreshold + 5)}
                  max={100}
                  value={cfg.alertThreshold}
                  onChange={(e) =>
                    updateZoneField(zone.id, 'alertThreshold', e.target.value)
                  }
                  className="w-full accent-rose-500"
                />
              </div>

              {/* Threshold Band Preview */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-mono text-slate-400">
                  Density Band Preview
                </div>
                <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="bg-emerald-500/85 transition-all"
                    style={{ width: `${greenWidth}%` }}
                  />
                  <div
                    className="bg-amber-400/90 transition-all"
                    style={{ width: `${yellowWidth}%` }}
                  />
                  <div
                    className="bg-rose-500/90 transition-all"
                    style={{ width: `${redWidth}%` }}
                  />
                </div>
                <div className="flex justify-between font-mono text-[10px] text-slate-400">
                  <span className="text-emerald-400">
                    0–{cfg.warningThreshold - 1}% Safe
                  </span>
                  <span className="text-amber-400">
                    {cfg.warningThreshold}–{cfg.alertThreshold}% Moderate
                  </span>
                  <span className="text-rose-400">
                    &gt;{cfg.alertThreshold}% Alert
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Audio & Simulation Controls */}
      <section className="grid gap-5 md:grid-cols-2">
        <div className="control-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Volume2 className="h-4 w-4 text-cyan-400" />
            <h3 className="text-base font-bold text-white">Audio Alert Settings</h3>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
            <div>
              <div className="text-sm font-medium text-white">
                Play Warning Sound
              </div>
              <div className="text-xs text-slate-400">
                Synthesized chime played when a zone turns red
              </div>
            </div>
            <label className="relative inline-flex cursor-pointer items-center">
              <input
                type="checkbox"
                checked={draft.soundEnabled}
                onChange={(e) => {
                  setDraft((prev) => ({ ...prev, soundEnabled: e.target.checked }));
                  setSavedNotice('');
                }}
                className="peer sr-only"
              />
              <div className="h-5 w-9 rounded-full bg-slate-700 transition peer-checked:bg-cyan-500 after:absolute after:top-0.5 after:left-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-4" />
            </label>
          </div>

          <button
            type="button"
            onClick={() => playAlertSound({ force: true })}
            className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
          >
            <Volume2 className="h-3.5 w-3.5" />
            Test Alert Sound
          </button>
        </div>

        <div className="control-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Sliders className="h-4 w-4 text-blue-400" />
            <h3 className="text-base font-bold text-white">Telemetry Interval</h3>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="sim-interval"
              className="flex items-center justify-between text-xs font-medium text-slate-300"
            >
              <span>Simulated Update Frequency</span>
              <span className="font-mono text-cyan-300">
                {(draft.simulationIntervalMs / 1000).toFixed(1)}s
              </span>
            </label>
            <input
              id="sim-interval"
              type="range"
              min={1500}
              max={10000}
              step={500}
              value={draft.simulationIntervalMs}
              onChange={(e) => {
                setDraft((prev) => ({
                  ...prev,
                  simulationIntervalMs: Number(e.target.value),
                }));
                setSavedNotice('');
              }}
              className="w-full accent-cyan-400"
            />
            <div className="flex justify-between font-mono text-[10px] text-slate-500">
              <span>1.5s (Fast)</span>
              <span>10s (Calm)</span>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-blue-500/20 bg-blue-500/10 p-3 text-xs text-blue-200/90">
            <Database className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
            <span>
              Settings &amp; alert logs persist in local browser storage via{' '}
              <code className="rounded bg-slate-900 px-1 py-0.5 font-mono text-[11px] text-cyan-300">
                crowdDataService.js
              </code>{' '}
              so a real backend API can be connected later.
            </span>
          </div>
        </div>
      </section>
    </form>
  );
}
