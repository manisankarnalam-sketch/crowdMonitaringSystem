import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Gauge,
  BellRing,
  MapPin,
  Pause,
  Play,
  Zap,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Video,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useCrowd } from '../context/CrowdContext';
import { getStatusMeta } from '../utils/density';
import { SourceBadge, StatusBadge } from '../components/StatusBadge';
import { VenueMap } from '../components/VenueMap';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-cyan-500/35 bg-slate-950/95 p-3 text-xs shadow-xl backdrop-blur-md">
      <div className="mb-1.5 border-b border-slate-800 pb-1 font-mono font-semibold text-cyan-300">
        {label}
      </div>
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-300">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="font-mono font-bold text-white tabular-nums">
              {entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const {
    zones,
    history,
    stats,
    simulationRunning,
    setSimulationRunning,
    triggerTestAlert,
    liveFeed,
  } = useCrowd();

  const [selectedZoneId, setSelectedZoneId] = useState('main-hall');
  const [chartMode, setChartMode] = useState('all'); // 'all' | 'total'

  const overallMeta = getStatusMeta(stats.overallStatus);

  return (
    <div className="space-y-6 pb-6">
      {/* Header Control Strip */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-white sm:text-2xl">
            Live Control Room
          </h2>
          <p className="text-xs text-slate-400 sm:text-sm">
            Real-time crowd counts, zone densities, and venue heatmap. Non-live zones are clearly labeled <strong className="text-slate-200">Simulated</strong>.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSimulationRunning((r) => !r)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              simulationRunning
                ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25'
                : 'border-amber-500/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
            }`}
          >
            {simulationRunning ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                Pause Sim
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                Resume Sim
              </>
            )}
          </button>

          <button
            onClick={() => triggerTestAlert(selectedZoneId || 'food-court')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/25"
            title="Spike selected zone above threshold to test pop-up, sound, and alert log"
          >
            <Zap className="h-3.5 w-3.5" />
            Test Red Alert
          </button>

          <Link
            to="/live-detection"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-cyan-500/20 transition hover:from-cyan-400 hover:to-blue-500"
          >
            <Video className="h-3.5 w-3.5" />
            {liveFeed.active ? 'Live AI Active' : 'Connect Camera'}
          </Link>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="control-card control-card-hover rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium tracking-wide text-slate-400 uppercase">
              Current People Count
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-500/25 bg-cyan-500/10 text-cyan-300">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-bold text-white tabular-nums">
              {stats.totalPeople}
            </span>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              / {stats.totalCapacity} cap
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-400">
            Across all {stats.totalZones} monitored zones
          </p>
        </div>

        <div className="control-card control-card-hover rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium tracking-wide text-slate-400 uppercase">
              Crowd Density
            </span>
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl border ${overallMeta.bgClass} ${overallMeta.borderClass} ${overallMeta.textClass}`}
            >
              <Gauge className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2.5">
            <span
              className={`font-mono text-3xl font-bold tabular-nums ${overallMeta.textClass}`}
            >
              {stats.overallDensity.toFixed(1)}%
            </span>
            <StatusBadge status={stats.overallStatus} size="xs" />
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-500 ${overallMeta.barClass}`}
              style={{ width: `${Math.min(100, stats.overallDensity)}%` }}
            />
          </div>
        </div>

        <div
          className={`control-card control-card-hover rounded-2xl p-5 ${
            stats.activeAlerts > 0 ? 'zone-alert-pulse' : ''
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium tracking-wide text-slate-400 uppercase">
              Active Alerts
            </span>
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
                stats.activeAlerts > 0
                  ? 'border-rose-500/45 bg-rose-500/15 text-rose-300'
                  : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
              }`}
            >
              <BellRing className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span
              className={`font-mono text-3xl font-bold tabular-nums ${
                stats.activeAlerts > 0 ? 'text-rose-400' : 'text-emerald-400'
              }`}
            >
              {stats.activeAlerts}
            </span>
            <span className="text-xs text-slate-400">
              {stats.activeAlerts > 0 ? 'need attention' : 'all clear'}
            </span>
          </div>
          <Link
            to="/alerts"
            className="mt-1.5 inline-block text-xs font-medium text-cyan-400 hover:text-cyan-300"
          >
            Open alert log →
          </Link>
        </div>

        <div className="control-card control-card-hover rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium tracking-wide text-slate-400 uppercase">
              Monitored Zones
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-500/10 text-blue-300">
              <MapPin className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-bold text-white tabular-nums">
              {stats.totalZones}
            </span>
            <span className="text-xs text-slate-400">active sectors</span>
          </div>
          <p className="mt-1.5 font-mono text-[11px] text-slate-400">
            <span className="text-emerald-400">
              {stats.totalZones - stats.redZones - stats.yellowZones} safe
            </span>{' '}
            •{' '}
            <span className="text-amber-400">{stats.yellowZones} mod</span> •{' '}
            <span className="text-rose-400">{stats.redZones} red</span>
          </p>
        </div>
      </section>

      {/* Zone Cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">Zone Status Cards</h3>
          <span className="font-mono text-[11px] text-slate-400">
            Density = count / capacity × 100
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {zones.map((zone) => {
            const meta = getStatusMeta(zone.status);
            const isSelected = selectedZoneId === zone.id;

            return (
              <button
                key={zone.id}
                onClick={() => setSelectedZoneId(zone.id)}
                className={`control-card flex flex-col rounded-2xl p-5 text-left transition-all ${
                  zone.status === 'overcrowded' ? 'zone-alert-pulse' : ''
                } ${
                  isSelected
                    ? 'ring-2 ring-cyan-400/60'
                    : 'control-card-hover'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
                      {zone.code}
                    </div>
                    <h4 className="text-base font-bold text-white">{zone.name}</h4>
                  </div>
                  <SourceBadge source={zone.source} />
                </div>

                <div className="mt-4 flex items-end justify-between gap-2">
                  <div>
                    <div className="font-mono text-2xl font-bold text-white tabular-nums">
                      {zone.count}
                      <span className="text-sm font-normal text-slate-400">
                        {' '}
                        / {zone.capacity}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-1 font-mono text-[11px] text-slate-400">
                      {zone.trend > 0 ? (
                        <ArrowUpRight className="h-3.5 w-3.5 text-amber-400" />
                      ) : zone.trend < 0 ? (
                        <ArrowDownRight className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Minus className="h-3.5 w-3.5 text-slate-500" />
                      )}
                      {zone.trend > 0
                        ? `+${zone.trend} last tick`
                        : zone.trend < 0
                          ? `${zone.trend} last tick`
                          : 'Steady'}
                    </div>
                  </div>

                  <div className="text-right">
                    <div
                      className={`font-mono text-2xl font-bold tabular-nums ${meta.textClass}`}
                    >
                      {zone.density.toFixed(0)}%
                    </div>
                    <StatusBadge status={zone.status} size="xs" />
                  </div>
                </div>

                {/* Progress Bar with warning/alert marker ticks */}
                <div className="relative mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-800/90">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${meta.barClass}`}
                    style={{ width: `${Math.min(100, zone.density)}%` }}
                  />
                  <span
                    className="absolute top-0 bottom-0 w-0.5 bg-amber-300/70"
                    style={{ left: `${zone.warningThreshold}%` }}
                    title={`Warning threshold: ${zone.warningThreshold}%`}
                  />
                  <span
                    className="absolute top-0 bottom-0 w-0.5 bg-rose-300/90"
                    style={{ left: `${zone.alertThreshold}%` }}
                    title={`Alert threshold: ${zone.alertThreshold}%`}
                  />
                </div>

                <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-slate-500">
                  <span>Warn: {zone.warningThreshold}%</span>
                  <span>Alert: {zone.alertThreshold}%</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Venue Map + Line Chart */}
      <section className="grid gap-6 xl:grid-cols-12">
        <div className="control-card rounded-2xl p-5 xl:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Venue Density Map</h3>
              <p className="text-xs text-slate-400">
                Live spatial overview colored by zone crowd level
              </p>
            </div>
            <span className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-[11px] text-cyan-300">
              4 Sectors
            </span>
          </div>
          <VenueMap
            zones={zones}
            selectedZoneId={selectedZoneId}
            onSelectZone={setSelectedZoneId}
          />
        </div>

        <div className="control-card flex flex-col rounded-2xl p-5 xl:col-span-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-white">
                Crowd Count Over Time
              </h3>
              <p className="text-xs text-slate-400">
                Rolling telemetry history ({history.length} snapshots)
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1 text-xs">
              <button
                onClick={() => setChartMode('all')}
                className={`rounded-lg px-2.5 py-1 font-medium transition ${
                  chartMode === 'all'
                    ? 'bg-cyan-500/20 text-cyan-300'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                By Zone
              </button>
              <button
                onClick={() => setChartMode('total')}
                className={`rounded-lg px-2.5 py-1 font-medium transition ${
                  chartMode === 'total'
                    ? 'bg-cyan-500/20 text-cyan-300'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Total
              </button>
            </div>
          </div>

          <div className="h-[320px] w-full min-w-0">
            <ResponsiveContainer width="100%" height={320}>
              <LineChart
                data={history}
                margin={{ top: 8, right: 12, left: -12, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(148, 163, 184, 0.12)"
                />
                <XAxis
                  dataKey="time"
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  minTickGap={24}
                />
                <YAxis
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  wrapperStyle={{ fontSize: 12, paddingTop: 10 }}
                  iconType="circle"
                />

                {chartMode === 'total' ? (
                  <Line
                    type="monotone"
                    dataKey="total"
                    name="Total Crowd"
                    stroke="#22d3ee"
                    strokeWidth={3}
                    dot={false}
                    activeDot={{ r: 5, fill: '#22d3ee' }}
                    isAnimationActive={false}
                  />
                ) : (
                  zones.map((zone) => (
                    <Line
                      key={zone.id}
                      type="monotone"
                      dataKey={zone.id}
                      name={zone.name}
                      stroke={zone.accent}
                      strokeWidth={zone.id === selectedZoneId ? 3 : 2}
                      strokeOpacity={zone.id === selectedZoneId ? 1 : 0.72}
                      dot={false}
                      activeDot={{ r: 4 }}
                      isAnimationActive={false}
                    />
                  ))
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
}
