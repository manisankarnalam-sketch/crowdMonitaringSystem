import React, { useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  Home,
  LayoutDashboard,
  Video,
  BellRing,
  Settings,
  Info,
  ShieldCheck,
  Menu,
  X,
  Volume2,
  VolumeX,
  Radar,
} from 'lucide-react';
import { useCrowd } from '../context/CrowdContext';
import { AlertPopup } from './AlertPopup';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/live-detection', label: 'Live Detection', icon: Video },
  { to: '/alerts', label: 'Alerts', icon: BellRing, badge: true },
  { to: '/settings', label: 'Settings', icon: Settings },
  { to: '/about', label: 'About', icon: Info },
];

const PAGE_TITLES = {
  '/': 'Overview',
  '/dashboard': 'Live Control Dashboard',
  '/live-detection': 'AI Live Detection',
  '/alerts': 'Alert History & Response',
  '/settings': 'Zone & System Settings',
  '/about': 'About This Project',
};

export function Layout({ children }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { stats, settings, updateSettings, liveFeed, simulationRunning } = useCrowd();
  const location = useLocation();

  const toggleSound = () => {
    updateSettings({ ...settings, soundEnabled: !settings.soundEnabled });
  };

  const pageTitle = PAGE_TITLES[location.pathname] || 'Control Room';

  const SidebarContent = (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <Link
        to="/"
        onClick={() => setDrawerOpen(false)}
        className="flex items-center gap-3 border-b border-slate-800/80 px-5 py-5"
      >
        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-500/40 bg-gradient-to-br from-cyan-500/20 to-blue-600/25 shadow-lg shadow-cyan-500/15">
          <Radar className="h-5 w-5 text-cyan-300" />
          <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#080e1d] bg-emerald-400" />
        </div>
        <div className="min-w-0">
          <div className="truncate text-sm font-bold tracking-tight text-white">
            Smart Crowd
          </div>
          <div className="truncate font-mono text-[10px] tracking-widest text-cyan-400 uppercase">
            Monitoring Sys
          </div>
        </div>
      </Link>

      {/* Navigation */}
      <nav className="flex-1 space-y-1.5 px-3 py-5" aria-label="Main navigation">
        {NAV_ITEMS.map(({ to, label, icon: Icon, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={() => setDrawerOpen(false)}
            className={({ isActive }) =>
              `group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? 'border border-cyan-500/35 bg-gradient-to-r from-cyan-500/20 to-blue-600/10 text-cyan-200 shadow-inner shadow-cyan-500/10'
                  : 'border border-transparent text-slate-400 hover:bg-slate-800/60 hover:text-slate-100'
              }`
            }
          >
            <span className="flex items-center gap-3">
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </span>
            {badge && stats.activeAlerts > 0 && (
              <span className="inline-flex min-w-[22px] items-center justify-center rounded-full bg-rose-500 px-1.5 py-0.5 font-mono text-[11px] font-bold text-white shadow-md shadow-rose-500/40">
                {stats.activeAlerts}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Live telemetry status card */}
      <div className="m-3 space-y-3 rounded-xl border border-slate-800/90 bg-slate-900/70 p-3.5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
            System Status
          </span>
          <span
            className={`inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold ${
              simulationRunning || liveFeed.active ? 'text-emerald-400' : 'text-amber-400'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                simulationRunning || liveFeed.active
                  ? 'animate-pulse bg-emerald-400'
                  : 'bg-amber-400'
              }`}
            />
            {simulationRunning || liveFeed.active ? 'ACTIVE' : 'PAUSED'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 font-mono text-xs">
          <div className="rounded-lg bg-slate-950/70 px-2.5 py-2">
            <div className="text-[10px] text-slate-500 uppercase">People</div>
            <div className="font-bold text-cyan-300 tabular-nums">
              {stats.totalPeople}
            </div>
          </div>
          <div className="rounded-lg bg-slate-950/70 px-2.5 py-2">
            <div className="text-[10px] text-slate-500 uppercase">Red Zones</div>
            <div
              className={`font-bold tabular-nums ${
                stats.redZones > 0 ? 'text-rose-400' : 'text-emerald-400'
              }`}
            >
              {stats.redZones} / {stats.totalZones}
            </div>
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-2 text-[11px] leading-tight text-emerald-200/90">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
          <span>On-device AI only. Zero footage stored or face tracking.</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-transparent text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-slate-800/80 lg:bg-[#080e1d]/95 lg:backdrop-blur-xl">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer Backdrop */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm lg:hidden"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      {/* Mobile Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 border-r border-slate-800 bg-[#080e1d] shadow-2xl transition-transform duration-200 lg:hidden ${
          drawerOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <button
          onClick={() => setDrawerOpen(false)}
          className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
        {SidebarContent}
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        {/* Sticky Top Control Bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-slate-800/80 bg-[#070c19]/85 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setDrawerOpen(true)}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900 text-slate-200 hover:border-cyan-500/50 hover:text-cyan-300 lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-sm font-semibold text-white sm:text-base">
                {pageTitle}
              </h1>
              <div className="hidden items-center gap-2 font-mono text-[11px] text-slate-400 sm:flex">
                <span>Smart Crowd Monitoring System</span>
                <span>•</span>
                <span className="text-cyan-400">
                  {liveFeed.active && liveFeed.feedToEntrance
                    ? 'Entrance: Live AI • Others: Simulated'
                    : 'All Zones: Simulated Telemetry'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={toggleSound}
              title={settings.soundEnabled ? 'Mute alert sound' : 'Enable alert sound'}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition ${
                settings.soundEnabled
                  ? 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20'
                  : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
              }`}
            >
              {settings.soundEnabled ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
              <span className="hidden sm:inline">
                {settings.soundEnabled ? 'Sound On' : 'Muted'}
              </span>
            </button>

            <Link
              to="/alerts"
              className={`relative inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition ${
                stats.activeAlerts > 0
                  ? 'border-rose-500/50 bg-rose-500/15 text-rose-300 hover:bg-rose-500/25'
                  : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-500/40'
              }`}
            >
              <BellRing
                className={`h-4 w-4 ${stats.activeAlerts > 0 ? 'animate-pulse text-rose-400' : ''}`}
              />
              <span className="hidden sm:inline">Alerts</span>
              <span
                className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] font-bold ${
                  stats.activeAlerts > 0
                    ? 'bg-rose-500 text-white'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                {stats.activeAlerts}
              </span>
            </Link>
          </div>
        </header>

        {/* Page Body */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-800/70 px-4 py-4 text-center text-xs text-slate-500 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 sm:flex-row">
            <span>
              Smart Crowd Monitoring System — Anonymous AI Crowd Safety Prototype
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              No footage stored • No face recognition • Data layer isolated
            </span>
          </div>
        </footer>
      </div>

      {/* Global Red-Zone Pop-up Alert */}
      <AlertPopup />
    </div>
  );
}
