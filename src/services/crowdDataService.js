/**
 * Centralized Data Layer — Smart Crowd Monitoring System
 *
 * All zone definitions, simulated telemetry, settings persistence, and alert
 * history live in this single module so a real backend (REST API / WebSocket /
 * MQTT camera edge nodes) can be swapped in later without modifying UI pages.
 *
 * Privacy guarantee: Only numeric counts, timestamps, thresholds, and alert
 * logs are handled here. No camera frames or images are ever stored or sent.
 */

import {
  DEFAULT_ALERT_THRESHOLD,
  DEFAULT_WARNING_THRESHOLD,
  calculateDensity,
  clamp,
  formatShortTime,
  getCrowdStatus,
} from '../utils/density';

const STORAGE_KEYS = {
  settings: 'scms_settings_v1',
  alerts: 'scms_alerts_v1',
};

export const DEFAULT_ZONES = [
  {
    id: 'entrance',
    name: 'Entrance',
    code: 'CAM-01',
    description: 'Main security gate & entry turnstiles',
    capacity: 40,
    warningThreshold: DEFAULT_WARNING_THRESHOLD,
    alertThreshold: DEFAULT_ALERT_THRESHOLD,
    initialCount: 18,
    accent: '#38bdf8',
  },
  {
    id: 'main-hall',
    name: 'Main Hall',
    code: 'CAM-02',
    description: 'Central gathering concourse & stage view',
    capacity: 120,
    warningThreshold: DEFAULT_WARNING_THRESHOLD,
    alertThreshold: DEFAULT_ALERT_THRESHOLD,
    initialCount: 68,
    accent: '#22d3ee',
  },
  {
    id: 'food-court',
    name: 'Food Court',
    code: 'CAM-03',
    description: 'Dining stalls & waiting queue corridor',
    capacity: 60,
    warningThreshold: DEFAULT_WARNING_THRESHOLD,
    alertThreshold: DEFAULT_ALERT_THRESHOLD,
    initialCount: 42,
    accent: '#60a5fa',
  },
  {
    id: 'exit',
    name: 'Exit',
    code: 'CAM-04',
    description: 'Primary emergency & egress gate pathway',
    capacity: 40,
    warningThreshold: DEFAULT_WARNING_THRESHOLD,
    alertThreshold: DEFAULT_ALERT_THRESHOLD,
    initialCount: 14,
    accent: '#818cf8',
  },
];

export const DEFAULT_SETTINGS = {
  soundEnabled: true,
  simulationIntervalMs: 3000,
  zones: DEFAULT_ZONES.reduce((acc, zone) => {
    acc[zone.id] = {
      capacity: zone.capacity,
      warningThreshold: zone.warningThreshold,
      alertThreshold: zone.alertThreshold,
    };
    return acc;
  }, {}),
};

/**
 * Load saved settings from localStorage (placeholder for GET /api/settings).
 */
export function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.settings);
    if (!raw) return structuredClone(DEFAULT_SETTINGS);
    const parsed = JSON.parse(raw);

    const mergedZones = {};
    DEFAULT_ZONES.forEach((zone) => {
      const saved = parsed?.zones?.[zone.id];
      const warning = clamp(
        Number(saved?.warningThreshold ?? zone.warningThreshold),
        10,
        90
      );
      const alert = clamp(
        Number(saved?.alertThreshold ?? zone.alertThreshold),
        warning + 5,
        100
      );
      mergedZones[zone.id] = {
        capacity: clamp(Number(saved?.capacity ?? zone.capacity), 5, 10000),
        warningThreshold: warning,
        alertThreshold: alert,
      };
    });

    return {
      soundEnabled:
        typeof parsed?.soundEnabled === 'boolean'
          ? parsed.soundEnabled
          : DEFAULT_SETTINGS.soundEnabled,
      simulationIntervalMs: clamp(
        Number(parsed?.simulationIntervalMs ?? DEFAULT_SETTINGS.simulationIntervalMs),
        1500,
        10000
      ),
      zones: mergedZones,
    };
  } catch {
    return structuredClone(DEFAULT_SETTINGS);
  }
}

/**
 * Save settings to localStorage (placeholder for PUT /api/settings).
 */
export function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

/**
 * Create initial zone runtime snapshot with realistic counts.
 */
export function getInitialZones(settings = DEFAULT_SETTINGS) {
  return DEFAULT_ZONES.map((zone) => {
    const cfg = settings.zones[zone.id] || {
      capacity: zone.capacity,
      warningThreshold: zone.warningThreshold,
      alertThreshold: zone.alertThreshold,
    };
    const count = clamp(zone.initialCount, 0, Math.round(cfg.capacity * 1.15));
    const density = calculateDensity(count, cfg.capacity);
    return {
      id: zone.id,
      name: zone.name,
      code: zone.code,
      description: zone.description,
      accent: zone.accent,
      capacity: cfg.capacity,
      warningThreshold: cfg.warningThreshold,
      alertThreshold: cfg.alertThreshold,
      count,
      density,
      status: getCrowdStatus(density, cfg.warningThreshold, cfg.alertThreshold),
      source: 'simulated', // 'simulated' | 'live'
      trend: 0,
      updatedAt: new Date().toISOString(),
    };
  });
}

/**
 * Generate initial time-series history so Dashboard charts render richly on first load.
 */
export function generateInitialHistory(zones, intervalMs = 3000, points = 16) {
  const now = Date.now();
  const series = [];

  for (let i = points - 1; i >= 0; i--) {
    const ts = new Date(now - i * intervalMs);
    const point = {
      time: formatShortTime(ts),
      timestamp: ts.getTime(),
      total: 0,
    };

    zones.forEach((zone) => {
      const wave = Math.sin((points - i) * 0.55 + zone.name.length) * 0.14;
      const noise = (Math.random() - 0.5) * 0.08;
      const value =
        i === 0
          ? zone.count
          : Math.max(0, Math.round(zone.count * (1 + wave + noise)));
      point[zone.id] = value;
      point.total += value;
    });

    series.push(point);
  }

  return series;
}

/**
 * Simulate next people count for a zone (placeholder for WebSocket telemetry).
 * Uses smooth random drift with gentle crowding waves around 30%-92% capacity
 * so operators can observe safe, moderate, and occasional high-density states.
 */
export function simulateNextCount(zone) {
  const ratio = zone.count / Math.max(1, zone.capacity);
  // Smooth random walk biased gently around healthy mid-density (40%–78%)
  // with occasional brief surges so operators see realistic transitions without alert spam.
  let drift = (Math.random() - 0.5) * zone.capacity * 0.11;

  if (ratio > 0.82) {
    drift -= zone.capacity * 0.08;
  } else if (ratio < 0.32) {
    drift += zone.capacity * 0.08;
  }

  // Occasional surge simulation (~2% chance per tick)
  if (Math.random() < 0.02 && ratio < 0.78) {
    drift += zone.capacity * 0.19;
  }

  const next = Math.round(zone.count + drift);
  return clamp(next, 2, Math.round(zone.capacity * 1.1));
}

/**
 * Default seed alerts so the Alerts page immediately demonstrates its format.
 */
export function getSeedAlerts() {
  const now = Date.now();
  return [
    {
      id: 'seed-alert-1',
      timestamp: new Date(now - 1000 * 60 * 14).toISOString(),
      timeLabel: formatShortTime(new Date(now - 1000 * 60 * 14)),
      zoneId: 'food-court',
      zoneName: 'Food Court',
      count: 54,
      capacity: 60,
      density: 90,
      severity: 'Critical',
      status: 'Acknowledged',
      source: 'Simulated',
      message: 'Food Court exceeded 85% threshold (54 / 60 people).',
      acknowledgedAt: new Date(now - 1000 * 60 * 11).toISOString(),
    },
    {
      id: 'seed-alert-2',
      timestamp: new Date(now - 1000 * 60 * 38).toISOString(),
      timeLabel: formatShortTime(new Date(now - 1000 * 60 * 38)),
      zoneId: 'main-hall',
      zoneName: 'Main Hall',
      count: 106,
      capacity: 120,
      density: 88.3,
      severity: 'Critical',
      status: 'Acknowledged',
      source: 'Simulated',
      message: 'Main Hall exceeded 85% threshold (106 / 120 people).',
      acknowledgedAt: new Date(now - 1000 * 60 * 34).toISOString(),
    },
  ];
}

/**
 * Load alert history from localStorage (placeholder for GET /api/alerts).
 */
export function loadAlerts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.alerts);
    if (!raw) return getSeedAlerts();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : getSeedAlerts();
  } catch {
    return getSeedAlerts();
  }
}

/**
 * Save alert history to localStorage (placeholder for POST/PATCH /api/alerts).
 */
export function saveAlerts(alerts) {
  try {
    localStorage.setItem(STORAGE_KEYS.alerts, JSON.stringify(alerts.slice(0, 100)));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Build a standardized alert record when a zone enters critical density.
 */
export function createAlertRecord(zone, { isTest = false } = {}) {
  const now = new Date();
  return {
    id: `alert-${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: now.toISOString(),
    timeLabel: formatShortTime(now),
    zoneId: zone.id,
    zoneName: zone.name,
    count: zone.count,
    capacity: zone.capacity,
    density: zone.density,
    severity: 'Critical',
    status: 'Active',
    source: isTest ? 'Demo Test' : zone.source === 'live' ? 'LIVE AI' : 'Simulated',
    message: `${zone.name} reached ${zone.density.toFixed(1)}% density (${zone.count} / ${zone.capacity} people, threshold ${zone.alertThreshold}%).`,
    acknowledgedAt: null,
  };
}
