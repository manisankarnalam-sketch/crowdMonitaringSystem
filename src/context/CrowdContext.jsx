import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  DEFAULT_SETTINGS,
  createAlertRecord,
  generateInitialHistory,
  getInitialZones,
  loadAlerts,
  loadSettings,
  saveAlerts,
  saveSettings,
  simulateNextCount,
} from '../services/crowdDataService';
import { playAlertSound } from '../utils/audioAlert';
import { calculateDensity, formatShortTime, getCrowdStatus } from '../utils/density';

const CrowdContext = createContext(null);

const MAX_HISTORY_POINTS = 28;

export function CrowdProvider({ children }) {
  const [settings, setSettings] = useState(() => loadSettings());
  const [zones, setZones] = useState(() => getInitialZones(settings));
  const [history, setHistory] = useState(() =>
    generateInitialHistory(zones, settings.simulationIntervalMs, 16)
  );
  const [alerts, setAlerts] = useState(() => loadAlerts());
  const [popupAlert, setPopupAlert] = useState(null);
  const [simulationRunning, setSimulationRunning] = useState(true);
  const [liveFeed, setLiveFeed] = useState({
    active: false,
    mode: null, // 'webcam' | 'video' | null
    count: 0,
    feedToEntrance: true,
  });

  const prevStatusesRef = useRef({});
  const settingsRef = useRef(settings);
  const liveFeedRef = useRef(liveFeed);
  const zonesRef = useRef(zones);

  useEffect(() => {
    zonesRef.current = zones;
  }, [zones]);

  useEffect(() => {
    settingsRef.current = settings;
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveAlerts(alerts);
  }, [alerts]);

  useEffect(() => {
    liveFeedRef.current = liveFeed;
  }, [liveFeed]);

  // Seed initial previous statuses so we only alert on new transitions into red
  useEffect(() => {
    const map = {};
    zones.forEach((z) => {
      map[z.id] = z.status;
    });
    prevStatusesRef.current = map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const raiseAlertForZone = useCallback((zone, { isTest = false } = {}) => {
    const record = createAlertRecord(zone, { isTest });
    setAlerts((prev) => [record, ...prev]);
    setPopupAlert(record);
    playAlertSound({ enabled: settingsRef.current.soundEnabled });
    return record;
  }, []);

  const applyZonesUpdate = useCallback(
    (updater, { appendHistory = true } = {}) => {
      setZones((prevZones) => {
        const nextZones = updater(prevZones);
        const newlyRed = [];

        nextZones.forEach((zone) => {
          const prevStatus = prevStatusesRef.current[zone.id];
          if (zone.status === 'overcrowded' && prevStatus !== 'overcrowded') {
            newlyRed.push(zone);
          }
          prevStatusesRef.current[zone.id] = zone.status;
        });

        if (newlyRed.length > 0) {
          // Defer side effects outside state updater
          queueMicrotask(() => {
            newlyRed.forEach((zone) => raiseAlertForZone(zone));
          });
        }

        if (appendHistory) {
          const now = new Date();
          const point = {
            time: formatShortTime(now),
            timestamp: now.getTime(),
            total: 0,
          };
          nextZones.forEach((z) => {
            point[z.id] = z.count;
            point.total += z.count;
          });
          setHistory((prev) => [...prev.slice(-(MAX_HISTORY_POINTS - 1)), point]);
        }

        return nextZones;
      });
    },
    [raiseAlertForZone]
  );

  // Simulation loop: updates non-Entrance zones every interval (and Entrance when not using live AI)
  useEffect(() => {
    if (!simulationRunning) return undefined;

    const timer = setInterval(() => {
      const feed = liveFeedRef.current;
      applyZonesUpdate(
        (prevZones) =>
          prevZones.map((zone) => {
            if (zone.id === 'entrance' && feed.active && feed.feedToEntrance) {
              const count = Math.max(0, Number(feed.count) || 0);
              const density = calculateDensity(count, zone.capacity);
              return {
                ...zone,
                count,
                density,
                status: getCrowdStatus(density, zone.warningThreshold, zone.alertThreshold),
                source: 'live',
                trend: count - zone.count,
                updatedAt: new Date().toISOString(),
              };
            }

            const nextCount = simulateNextCount(zone);
            const density = calculateDensity(nextCount, zone.capacity);
            return {
              ...zone,
              count: nextCount,
              density,
              status: getCrowdStatus(density, zone.warningThreshold, zone.alertThreshold),
              source: 'simulated',
              trend: nextCount - zone.count,
              updatedAt: new Date().toISOString(),
            };
          }),
        { appendHistory: true }
      );
    }, settings.simulationIntervalMs);

    return () => clearInterval(timer);
  }, [simulationRunning, settings.simulationIntervalMs, applyZonesUpdate]);

  // Immediately push live detection count updates into Entrance zone
  const updateLiveDetection = useCallback(
    ({ active, mode, count, feedToEntrance }) => {
      setLiveFeed((prev) => {
        const next = {
          active: active ?? prev.active,
          mode: mode !== undefined ? mode : prev.mode,
          count: count ?? prev.count,
          feedToEntrance: feedToEntrance ?? prev.feedToEntrance,
        };

        // Immediately reflect live count / source toggle on Entrance zone
        if (next.active && next.feedToEntrance) {
          const safeCount = Math.max(0, Number(next.count) || 0);
          queueMicrotask(() => {
            applyZonesUpdate(
              (prevZones) =>
                prevZones.map((zone) => {
                  if (zone.id !== 'entrance') return zone;
                  const density = calculateDensity(safeCount, zone.capacity);
                  return {
                    ...zone,
                    count: safeCount,
                    density,
                    status: getCrowdStatus(density, zone.warningThreshold, zone.alertThreshold),
                    source: 'live',
                    trend: safeCount - zone.count,
                    updatedAt: new Date().toISOString(),
                  };
                }),
              { appendHistory: false }
            );
          });
        } else if (!next.active || !next.feedToEntrance) {
          queueMicrotask(() => {
            setZones((prevZones) =>
              prevZones.map((zone) =>
                zone.id === 'entrance' && zone.source === 'live'
                  ? { ...zone, source: 'simulated' }
                  : zone
              )
            );
          });
        }

        return next;
      });
    },
    [applyZonesUpdate]
  );

  // Update settings and immediately recalculate zone density/statuses
  const updateSettings = useCallback(
    (newSettings) => {
      setSettings(newSettings);
      applyZonesUpdate(
        (prevZones) =>
          prevZones.map((zone) => {
            const cfg = newSettings.zones[zone.id];
            if (!cfg) return zone;
            const density = calculateDensity(zone.count, cfg.capacity);
            return {
              ...zone,
              capacity: cfg.capacity,
              warningThreshold: cfg.warningThreshold,
              alertThreshold: cfg.alertThreshold,
              density,
              status: getCrowdStatus(density, cfg.warningThreshold, cfg.alertThreshold),
            };
          }),
        { appendHistory: false }
      );
    },
    [applyZonesUpdate]
  );

  const resetSettings = useCallback(() => {
    const fresh = structuredClone(DEFAULT_SETTINGS);
    updateSettings(fresh);
  }, [updateSettings]);

  const acknowledgeAlert = useCallback((alertId) => {
    const ackTime = new Date().toISOString();
    setAlerts((prev) =>
      prev.map((a) =>
        a.id === alertId ? { ...a, status: 'Acknowledged', acknowledgedAt: ackTime } : a
      )
    );
    setPopupAlert((prev) => (prev && prev.id === alertId ? null : prev));
  }, []);

  const acknowledgeAllAlerts = useCallback(() => {
    const ackTime = new Date().toISOString();
    setAlerts((prev) =>
      prev.map((a) =>
        a.status === 'Active' ? { ...a, status: 'Acknowledged', acknowledgedAt: ackTime } : a
      )
    );
    setPopupAlert(null);
  }, []);

  const clearAlerts = useCallback(() => {
    setAlerts([]);
    setPopupAlert(null);
  }, []);

  const dismissPopup = useCallback(() => {
    setPopupAlert(null);
  }, []);

  // Demo helper: spike a zone above its alert threshold to verify popup, sound & logging
  const triggerTestAlert = useCallback(
    (zoneId = 'food-court') => {
      const currentZones = zonesRef.current;
      const target = currentZones.find((z) => z.id === zoneId) || currentZones[0];
      if (!target) return;

      const targetCount = Math.ceil((target.capacity * (target.alertThreshold + 7)) / 100);
      const density = calculateDensity(targetCount, target.capacity);
      const spikedZone = {
        ...target,
        count: targetCount,
        density,
        status: 'overcrowded',
        trend: targetCount - target.count,
        updatedAt: new Date().toISOString(),
      };

      const nextZones = currentZones.map((z) => (z.id === target.id ? spikedZone : z));
      prevStatusesRef.current[target.id] = 'overcrowded';
      setZones(nextZones);

      const now = new Date();
      const point = {
        time: formatShortTime(now),
        timestamp: now.getTime(),
        total: 0,
      };
      nextZones.forEach((z) => {
        point[z.id] = z.count;
        point.total += z.count;
      });
      setHistory((prev) => [...prev.slice(-(MAX_HISTORY_POINTS - 1)), point]);

      raiseAlertForZone(spikedZone, { isTest: true });
    },
    [raiseAlertForZone]
  );

  const stats = useMemo(() => {
    const totalPeople = zones.reduce((sum, z) => sum + z.count, 0);
    const totalCapacity = zones.reduce((sum, z) => sum + z.capacity, 0);
    const overallDensity = calculateDensity(totalPeople, totalCapacity);
    const activeAlerts = alerts.filter((a) => a.status === 'Active').length;
    const redZones = zones.filter((z) => z.status === 'overcrowded').length;
    const yellowZones = zones.filter((z) => z.status === 'moderate').length;
    const overallStatus = getCrowdStatus(overallDensity);

    return {
      totalPeople,
      totalCapacity,
      overallDensity,
      overallStatus,
      activeAlerts,
      totalZones: zones.length,
      redZones,
      yellowZones,
    };
  }, [zones, alerts]);

  const value = useMemo(
    () => ({
      zones,
      history,
      alerts,
      settings,
      stats,
      popupAlert,
      simulationRunning,
      liveFeed,
      setSimulationRunning,
      updateSettings,
      resetSettings,
      updateLiveDetection,
      acknowledgeAlert,
      acknowledgeAllAlerts,
      clearAlerts,
      dismissPopup,
      triggerTestAlert,
    }),
    [
      zones,
      history,
      alerts,
      settings,
      stats,
      popupAlert,
      simulationRunning,
      liveFeed,
      updateSettings,
      resetSettings,
      updateLiveDetection,
      acknowledgeAlert,
      acknowledgeAllAlerts,
      clearAlerts,
      dismissPopup,
      triggerTestAlert,
    ]
  );

  return <CrowdContext.Provider value={value}>{children}</CrowdContext.Provider>;
}

export function useCrowd() {
  const ctx = useContext(CrowdContext);
  if (!ctx) {
    throw new Error('useCrowd must be used inside CrowdProvider');
  }
  return ctx;
}
