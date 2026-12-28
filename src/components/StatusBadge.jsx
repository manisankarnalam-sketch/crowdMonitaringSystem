import React from 'react';
import { getStatusMeta } from '../utils/density';
import { Radio, Cpu } from 'lucide-react';

export function StatusBadge({ status, size = 'sm' }) {
  const meta = getStatusMeta(status);
  const sizeClass =
    size === 'xs' ? 'text-[11px] px-2 py-0.5' : 'text-xs px-2.5 py-1';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${sizeClass} ${meta.bgClass} ${meta.borderClass} ${meta.textClass}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${meta.dotClass} ${
          status === 'overcrowded' ? 'animate-ping' : ''
        }`}
      />
      {meta.label}
    </span>
  );
}

export function SourceBadge({ source }) {
  if (source === 'live') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-cyan-500/40 bg-cyan-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-cyan-300 uppercase">
        <Radio className="h-3 w-3 animate-pulse" />
        Live AI
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-slate-600/70 bg-slate-800/80 px-2 py-0.5 font-mono text-[10px] font-medium tracking-wider text-slate-300 uppercase">
      <Cpu className="h-3 w-3 text-blue-400" />
      Simulated
    </span>
  );
}
