import React from 'react';
import {
  ShieldCheck,
  Target,
  Cpu,
  Users,
  Lock,
  EyeOff,
  ServerOff,
  Code2,
} from 'lucide-react';

const TECH_STACK = [
  {
    name: 'React + Vite',
    role: 'Fast SPA architecture & modular control-room UI',
    tag: 'Frontend',
  },
  {
    name: 'Tailwind CSS',
    role: 'Responsive dark theme, layout grids & subtle animations',
    tag: 'Styling',
  },
  {
    name: 'Recharts',
    role: 'Real-time multi-zone crowd count line chart visualizations',
    tag: 'Analytics',
  },
  {
    name: 'TensorFlow.js',
    role: 'Client-side machine learning runtime in the browser',
    tag: 'AI Runtime',
  },
  {
    name: 'COCO-SSD',
    role: 'Pre-trained object detector filtered to anonymous "person" boxes',
    tag: 'Vision Model',
  },
  {
    name: 'Web Audio API',
    role: 'Offline synthesized chime alerts for critical overcrowding',
    tag: 'Alerting',
  },
];

const TEAM_MEMBERS = [
  {
    name: 'Team Member 1',
    role: 'Project Lead & AI Integration',
    initials: 'TM',
    focus: 'TensorFlow.js COCO-SSD pipeline & threshold logic',
  },
  {
    name: 'Team Member 2',
    role: 'Frontend & Control Room UI',
    initials: 'TM',
    focus: 'Responsive React dashboard, SVG venue map & charts',
  },
  {
    name: 'Team Member 3',
    role: 'Data Layer & Alerting',
    initials: 'TM',
    focus: 'Telemetry service abstraction, alert logs & audio cues',
  },
  {
    name: 'Team Member 4',
    role: 'Testing & Documentation',
    initials: 'TM',
    focus: 'Safety validation, crowd scenarios & privacy review',
  },
];

export default function About() {
  return (
    <div className="space-y-8 pb-6">
      {/* Project Objective */}
      <section className="control-card rounded-3xl p-6 sm:p-8">
        <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-wider text-cyan-400 uppercase">
          <Target className="h-4 w-4" />
          Project Objective
        </div>
        <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
          Proactive Crowd Safety Through Anonymous AI
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
          The <strong className="text-white">Smart Crowd Monitoring System</strong> is
          designed to help venue managers, event organizers, and safety authorities
          monitor crowd density in real time across high-footfall environments such as
          temples, railway stations, shopping malls, stadiums, and college events.
          Rather than waiting for dangerous bottlenecks to form, the platform converts
          camera views into clear green / yellow / red density indicators and triggers
          timely warnings before overcrowding escalates.
        </p>

        {/* Privacy Pillars */}
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4">
            <EyeOff className="h-5 w-5 text-emerald-400" />
            <h3 className="mt-2.5 text-sm font-bold text-white">
              No Face Recognition
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-emerald-100/80">
              Only generic &ldquo;person&rdquo; bounding boxes are counted. No identities,
              demographics, or facial features are analyzed.
            </p>
          </div>
          <div className="rounded-2xl border border-cyan-500/25 bg-cyan-500/10 p-4">
            <ServerOff className="h-5 w-5 text-cyan-400" />
            <h3 className="mt-2.5 text-sm font-bold text-white">
              No Video Storage
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-cyan-100/80">
              Webcam frames and uploaded video clips stay inside your browser memory
              and are never uploaded or saved anywhere.
            </p>
          </div>
          <div className="rounded-2xl border border-blue-500/25 bg-blue-500/10 p-4">
            <Lock className="h-5 w-5 text-blue-400" />
            <h3 className="mt-2.5 text-sm font-bold text-white">
              Modular Architecture
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-blue-100/80">
              All state and simulation logic is isolated in a single data module so a
              real backend API can plug in cleanly later.
            </p>
          </div>
        </div>
      </section>

      {/* Technologies Used */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Code2 className="h-5 w-5 text-cyan-400" />
          <h2 className="text-xl font-bold text-white">Technologies Used</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TECH_STACK.map((tech) => (
            <div
              key={tech.name}
              className="control-card control-card-hover rounded-2xl p-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white">{tech.name}</h3>
                <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-300 uppercase">
                  {tech.tag}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-400">{tech.role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Team Members (Placeholders) */}
      <section className="space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-blue-400" />
            <h2 className="text-xl font-bold text-white">Project Team</h2>
          </div>
          <span className="font-mono text-xs text-slate-400">
            Placeholder cards — update with your team details
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TEAM_MEMBERS.map((member, index) => (
            <div
              key={member.name}
              className="control-card control-card-hover flex flex-col items-center rounded-2xl p-5 text-center"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-500/35 bg-gradient-to-br from-cyan-500/20 to-blue-600/25 font-mono text-base font-bold text-cyan-200">
                {member.initials}
                {index + 1}
              </div>
              <h3 className="mt-4 text-base font-bold text-white">{member.name}</h3>
              <div className="mt-0.5 text-xs font-medium text-cyan-400">
                {member.role}
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
                {member.focus}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer Note */}
      <section className="control-card flex flex-col items-start justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
            <Cpu className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Ready for Real Deployment</h3>
            <p className="text-xs text-slate-400">
              Replace the simulation helpers inside{' '}
              <code className="rounded bg-slate-900 px-1 py-0.5 font-mono text-[11px] text-cyan-300">
                src/services/crowdDataService.js
              </code>{' '}
              with your live camera backend API or WebSocket stream.
            </p>
          </div>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          Prototype v1.0
        </div>
      </section>
    </div>
  );
}
