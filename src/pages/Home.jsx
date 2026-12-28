import React from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  Cpu,
  BarChart3,
  BellRing,
  ArrowRight,
  ShieldCheck,
  Building2,
  Train,
  ShoppingBag,
  Trophy,
  GraduationCap,
  Zap,
  EyeOff,
  Activity,
  Sliders,
  Video,
  AlertTriangle,
} from 'lucide-react';
import { useCrowd } from '../context/CrowdContext';

const PIPELINE_STEPS = [
  {
    step: '01',
    title: 'Camera',
    desc: 'Live webcam or local video feed captures zone activity in real time.',
    icon: Camera,
    accent: 'from-blue-500/20 to-cyan-500/10 border-blue-500/35 text-blue-300',
  },
  {
    step: '02',
    title: 'AI Detection',
    desc: 'TensorFlow.js COCO-SSD detects anonymous "person" bounding boxes.',
    icon: Cpu,
    accent: 'from-cyan-500/20 to-sky-500/10 border-cyan-500/35 text-cyan-300',
  },
  {
    step: '03',
    title: 'Density Analysis',
    desc: 'Computes count / capacity × 100 and classifies Safe, Moderate, or Red.',
    icon: BarChart3,
    accent: 'from-sky-500/20 to-indigo-500/10 border-sky-500/35 text-sky-300',
  },
  {
    step: '04',
    title: 'Alert',
    desc: 'Triggers pop-up warning, audio chime, and logs incident for response.',
    icon: BellRing,
    accent: 'from-rose-500/20 to-amber-500/10 border-rose-500/35 text-rose-300',
  },
];

const FEATURES = [
  {
    icon: Activity,
    title: 'Real-Time Control Room',
    desc: 'Monitor total headcount, density percentage, active alerts, and zone maps in one crisp dark dashboard.',
  },
  {
    icon: EyeOff,
    title: 'Privacy-First On-Device AI',
    desc: 'Zero video uploads, zero storage, and strictly no face recognition—only anonymous person counts.',
  },
  {
    icon: Zap,
    title: 'Instant Threshold Warnings',
    desc: 'Automatic visual pop-up and sound chime the moment any zone crosses its configured overcrowding limit.',
  },
  {
    icon: Sliders,
    title: 'Per-Zone Configuration',
    desc: 'Adjust maximum capacity and warning/critical percentages for Entrance, Main Hall, Food Court, and Exit.',
  },
  {
    icon: Video,
    title: 'Webcam or Video Upload',
    desc: 'Test live camera streams or uploaded footage directly in your browser using TensorFlow.js COCO-SSD.',
  },
  {
    icon: ShieldCheck,
    title: 'Backend-Ready Data Layer',
    desc: 'All telemetry and alert logic lives in an isolated service module ready for REST or WebSocket integration.',
  },
];

const VENUES = [
  { label: 'Temples', icon: Building2 },
  { label: 'Railway Stations', icon: Train },
  { label: 'Shopping Malls', icon: ShoppingBag },
  { label: 'Stadiums', icon: Trophy },
  { label: 'College Events', icon: GraduationCap },
];

export default function Home() {
  const { stats } = useCrowd();

  return (
    <div className="space-y-12 pb-6">
      {/* Hero Section */}
      <section className="control-card relative overflow-hidden rounded-3xl px-6 py-10 sm:px-10 sm:py-14">
        {/* Decorative ambient glow */}
        <div className="pointer-events-none absolute -top-28 -right-28 h-80 w-80 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-24 h-72 w-72 rounded-full bg-blue-600/15 blur-3xl" />

        <div className="relative grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/35 bg-cyan-500/10 px-3.5 py-1.5 font-mono text-xs text-cyan-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />
              AI-Powered Public Safety • Privacy-Preserving Edge Detection
            </div>

            <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-white sm:text-5xl">
              Smart Crowd{' '}
              <span className="bg-gradient-to-r from-cyan-300 via-sky-400 to-blue-400 bg-clip-text text-transparent">
                Monitoring System
              </span>
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Real-time camera AI that detects people, analyzes zone density, and
              warns authorities before overcrowding turns dangerous—without storing
              footage or using face recognition.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-500/25 transition hover:from-cyan-400 hover:to-blue-500"
              >
                View Live Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/live-detection"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/90 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-cyan-500/50 hover:text-cyan-300"
              >
                <Video className="h-4 w-4 text-cyan-400" />
                Try Live Detection
              </Link>
            </div>
          </div>

          {/* Live Snapshot Card */}
          <div className="lg:col-span-4">
            <div className="rounded-2xl border border-cyan-500/25 bg-slate-950/75 p-5 shadow-inner">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="font-mono text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  Current Telemetry
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-emerald-400">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                  LIVE
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                  <div className="text-xs text-slate-400">People Now</div>
                  <div className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
                    {stats.totalPeople}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                  <div className="text-xs text-slate-400">Avg Density</div>
                  <div className="mt-1 font-mono text-2xl font-bold text-cyan-300 tabular-nums">
                    {stats.overallDensity.toFixed(0)}%
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                  <div className="text-xs text-slate-400">Active Alerts</div>
                  <div
                    className={`mt-1 font-mono text-2xl font-bold tabular-nums ${
                      stats.activeAlerts > 0 ? 'text-rose-400' : 'text-emerald-400'
                    }`}
                  >
                    {stats.activeAlerts}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                  <div className="text-xs text-slate-400">Zones</div>
                  <div className="mt-1 font-mono text-2xl font-bold text-blue-300 tabular-nums">
                    {stats.totalZones}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/50 px-3 py-2 font-mono text-[11px] text-slate-400">
                <span>Safe &lt;60%</span>
                <span className="text-amber-400">60–85%</span>
                <span className="text-rose-400">&gt;85% Alert</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem Statement & Target Venues */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="control-card rounded-2xl p-6 sm:p-8 lg:col-span-7">
          <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-wider text-amber-400 uppercase">
            <AlertTriangle className="h-4 w-4" />
            The Problem
          </div>
          <h2 className="mt-2 text-xl font-bold text-white sm:text-2xl">
            Overcrowding happens fast—manual monitoring reacts too late.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
            During peak hours at temples, railway platforms, shopping malls, stadiums,
            and college festivals, human crowds can surge from safe to dangerous within
            minutes. Traditional CCTV walls rely on tired operators guessing headcounts
            by eye. By transforming existing camera feeds into automated, anonymous
            density metrics, the Smart Crowd Monitoring System gives safety teams
            early warning while there is still time to redirect foot traffic.
          </p>
        </div>

        <div className="control-card flex flex-col justify-between rounded-2xl p-6 sm:p-8 lg:col-span-5">
          <div>
            <div className="font-mono text-xs font-semibold tracking-wider text-cyan-400 uppercase">
              Built For High-Footfall Venues
            </div>
            <h3 className="mt-2 text-lg font-bold text-white">
              Where early warnings save lives
            </h3>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {VENUES.map(({ label, icon: Icon }) => (
              <div
                key={label}
                className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900/65 px-3.5 py-2.5 text-sm font-medium text-slate-200"
              >
                <Icon className="h-4 w-4 shrink-0 text-cyan-400" />
                {label}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Pipeline */}
      <section className="space-y-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono text-xs font-semibold tracking-wider text-cyan-400 uppercase">
              Pipeline Architecture
            </span>
            <h2 className="mt-1 text-2xl font-bold text-white">How It Works</h2>
          </div>
          <span className="font-mono text-xs text-slate-400">
            Camera → AI Detection → Density Analysis → Alert
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {PIPELINE_STEPS.map(({ step, title, desc, icon: Icon, accent }, idx) => (
            <div key={step} className="relative">
              <div className="control-card control-card-hover flex h-full flex-col rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl border bg-gradient-to-br ${accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-xs font-bold text-slate-500">
                    STEP {step}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{desc}</p>
              </div>

              {idx < PIPELINE_STEPS.length - 1 && (
                <div className="pointer-events-none hidden xl:flex xl:absolute xl:top-1/2 xl:-right-3.5 xl:z-10 xl:-translate-y-1/2">
                  <ArrowRight className="h-4 w-4 text-cyan-400/80" />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Key Features */}
      <section className="space-y-5">
        <div>
          <span className="font-mono text-xs font-semibold tracking-wider text-blue-400 uppercase">
            Capabilities
          </span>
          <h2 className="mt-1 text-2xl font-bold text-white">Key Features</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="control-card control-card-hover rounded-2xl p-5"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-500/25 bg-cyan-500/10 text-cyan-300">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-white">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
