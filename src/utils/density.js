/**
 * Pure density & threshold classification utilities.
 * Formula: density = (peopleCount / zoneCapacity) * 100
 * Default bands:
 *   < 60%   => safe (green)
 *   60–85%  => moderate (yellow)
 *   > 85%   => overcrowded (red)
 */

export const DEFAULT_WARNING_THRESHOLD = 60;
export const DEFAULT_ALERT_THRESHOLD = 85;

export function calculateDensity(count, capacity) {
  const safeCapacity = Math.max(1, Number(capacity) || 1);
  const safeCount = Math.max(0, Number(count) || 0);
  return Math.round((safeCount / safeCapacity) * 1000) / 10;
}

export function getCrowdStatus(
  density,
  warningThreshold = DEFAULT_WARNING_THRESHOLD,
  alertThreshold = DEFAULT_ALERT_THRESHOLD
) {
  if (density > alertThreshold) {
    return 'overcrowded';
  }
  if (density >= warningThreshold) {
    return 'moderate';
  }
  return 'safe';
}

export const STATUS_META = {
  safe: {
    label: 'Safe',
    severity: 'Normal',
    colorHex: '#10b981',
    strokeHex: '#34d399',
    textClass: 'text-emerald-400',
    bgClass: 'bg-emerald-500/15',
    borderClass: 'border-emerald-500/40',
    barClass: 'bg-gradient-to-r from-emerald-500 to-teal-400',
    dotClass: 'bg-emerald-400',
    mapFill: 'rgba(16, 185, 129, 0.22)',
    mapStroke: '#10b981',
  },
  moderate: {
    label: 'Moderate',
    severity: 'Warning',
    colorHex: '#f59e0b',
    strokeHex: '#fbbf24',
    textClass: 'text-amber-400',
    bgClass: 'bg-amber-500/15',
    borderClass: 'border-amber-500/40',
    barClass: 'bg-gradient-to-r from-amber-500 to-yellow-400',
    dotClass: 'bg-amber-400',
    mapFill: 'rgba(245, 158, 11, 0.24)',
    mapStroke: '#f59e0b',
  },
  overcrowded: {
    label: 'Overcrowded',
    severity: 'Critical',
    colorHex: '#f43f5e',
    strokeHex: '#fb7185',
    textClass: 'text-rose-400',
    bgClass: 'bg-rose-500/15',
    borderClass: 'border-rose-500/50',
    barClass: 'bg-gradient-to-r from-rose-600 to-red-400',
    dotClass: 'bg-rose-500',
    mapFill: 'rgba(244, 63, 94, 0.3)',
    mapStroke: '#f43f5e',
  },
};

export function getStatusMeta(status) {
  return STATUS_META[status] || STATUS_META.safe;
}

export function formatTimeLabel(date = new Date()) {
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export function formatShortTime(date = new Date()) {
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}
