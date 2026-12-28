import React, { useMemo, useState } from 'react';
import {
  BellRing,
  CheckCircle2,
  Trash2,
  Zap,
  Filter,
  AlertTriangle,
  Clock,
} from 'lucide-react';
import { useCrowd } from '../context/CrowdContext';

export default function Alerts() {
  const {
    alerts,
    zones,
    acknowledgeAlert,
    acknowledgeAllAlerts,
    clearAlerts,
    triggerTestAlert,
  } = useCrowd();

  const [statusFilter, setStatusFilter] = useState('All'); // 'All' | 'Active' | 'Acknowledged'
  const [zoneFilter, setZoneFilter] = useState('All');

  const counts = useMemo(() => {
    const active = alerts.filter((a) => a.status === 'Active').length;
    const acknowledged = alerts.filter((a) => a.status === 'Acknowledged').length;
    return { total: alerts.length, active, acknowledged };
  }, [alerts]);

  const filteredAlerts = useMemo(() => {
    return alerts.filter((a) => {
      if (statusFilter !== 'All' && a.status !== statusFilter) return false;
      if (zoneFilter !== 'All' && a.zoneId !== zoneFilter) return false;
      return true;
    });
  }, [alerts, statusFilter, zoneFilter]);

  return (
    <div className="space-y-6 pb-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-white sm:text-2xl">
            Alert History
          </h2>
          <p className="text-xs text-slate-400 sm:text-sm">
            Every overcrowding incident exceeding a zone&apos;s red threshold is logged here with acknowledge tracking.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => triggerTestAlert('main-hall')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/25"
          >
            <Zap className="h-3.5 w-3.5" />
            Trigger Test Alert
          </button>
          {counts.active > 0 && (
            <button
              onClick={acknowledgeAllAlerts}
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Acknowledge All
            </button>
          )}
          {counts.total > 0 && (
            <button
              onClick={clearAlerts}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-rose-500/40 hover:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Summary Pills */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="control-card rounded-2xl p-4">
          <div className="text-xs text-slate-400">Total Logged</div>
          <div className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
            {counts.total}
          </div>
        </div>
        <div className="control-card rounded-2xl p-4">
          <div className="text-xs text-slate-400">Active (Unacknowledged)</div>
          <div
            className={`mt-1 font-mono text-2xl font-bold tabular-nums ${
              counts.active > 0 ? 'text-rose-400' : 'text-emerald-400'
            }`}
          >
            {counts.active}
          </div>
        </div>
        <div className="control-card rounded-2xl p-4">
          <div className="text-xs text-slate-400">Acknowledged</div>
          <div className="mt-1 font-mono text-2xl font-bold text-cyan-300 tabular-nums">
            {counts.acknowledged}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="control-card flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
            <Filter className="h-3.5 w-3.5" />
            Status:
          </span>
          {['All', 'Active', 'Acknowledged'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                statusFilter === status
                  ? 'border-cyan-500/45 bg-cyan-500/20 text-cyan-200'
                  : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="zone-filter" className="text-xs font-medium text-slate-400">
            Zone:
          </label>
          <select
            id="zone-filter"
            value={zoneFilter}
            onChange={(e) => setZoneFilter(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
          >
            <option value="All">All Zones</option>
            {zones.map((z) => (
              <option key={z.id} value={z.id}>
                {z.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Alert List / Table */}
      <div className="control-card overflow-hidden rounded-2xl">
        {filteredAlerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
              <BellRing className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-base font-bold text-white">
              No matching alerts
            </h3>
            <p className="mt-1 max-w-sm text-xs text-slate-400">
              All filtered zones are operating safely, or click &ldquo;Trigger Test Alert&rdquo; to simulate an overcrowding event.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-slate-800 bg-slate-950/70 font-mono text-[11px] tracking-wider text-slate-400 uppercase">
                <tr>
                  <th className="px-5 py-3.5">Time</th>
                  <th className="px-5 py-3.5">Zone</th>
                  <th className="px-5 py-3.5">Count</th>
                  <th className="px-5 py-3.5">Severity</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredAlerts.map((alert) => {
                  const isActive = alert.status === 'Active';
                  return (
                    <tr
                      key={alert.id}
                      className={`transition ${
                        isActive ? 'bg-rose-500/[0.05] hover:bg-rose-500/[0.09]' : 'hover:bg-slate-800/35'
                      }`}
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1.5 font-mono text-xs text-slate-200">
                          <Clock className="h-3.5 w-3.5 text-slate-500" />
                          {alert.timeLabel}
                        </div>
                        <div className="mt-0.5 font-mono text-[10px] text-slate-500">
                          {alert.source}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-semibold text-white">
                          {alert.zoneName}
                        </div>
                        <div className="mt-0.5 max-w-[260px] truncate text-xs text-slate-400">
                          {alert.message}
                        </div>
                      </td>
                      <td className="px-5 py-4 font-mono tabular-nums">
                        <div className="font-bold text-white">
                          {alert.count}
                          <span className="font-normal text-slate-400">
                            {' '}
                            / {alert.capacity}
                          </span>
                        </div>
                        <div className="text-[11px] text-rose-400">
                          {alert.density.toFixed(1)}% density
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/40 bg-rose-500/15 px-2.5 py-0.5 text-xs font-semibold text-rose-300">
                          <AlertTriangle className="h-3 w-3" />
                          {alert.severity}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        {isActive ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-300">
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400" />
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
                            <CheckCircle2 className="h-3 w-3" />
                            Acknowledged
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right">
                        {isActive ? (
                          <button
                            onClick={() => acknowledgeAlert(alert.id)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-3 py-1.5 text-xs font-semibold text-white shadow-sm shadow-rose-500/30 transition hover:bg-rose-400"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Acknowledge
                          </button>
                        ) : (
                          <span className="font-mono text-[11px] text-slate-500">
                            Resolved
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
