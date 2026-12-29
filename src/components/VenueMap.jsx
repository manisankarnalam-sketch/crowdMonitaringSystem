import React from 'react';
import { getStatusMeta } from '../utils/density';

const ZONE_RECTS = {
  entrance: { x: 28, y: 112, w: 148, h: 124, labelY: 162 },
  'main-hall': { x: 226, y: 58, w: 288, h: 164, labelY: 110 },
  'food-court': { x: 266, y: 260, w: 248, h: 98, labelY: 294 },
  exit: { x: 564, y: 112, w: 148, h: 124, labelY: 162 },
};

export function VenueMap({ zones, selectedZoneId, onSelectZone }) {
  const zoneById = zones.reduce((acc, z) => {
    acc[z.id] = z;
    return acc;
  }, {});

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-xl border border-slate-800/90 bg-[#050914] p-2 sm:p-3">
        <svg
          viewBox="0 0 740 422"
          className="h-auto w-full select-none"
          role="img"
          aria-label="Interactive venue crowd density map showing Entrance, Main Hall, Food Court, and Exit zones"
        >
          <defs>
            <pattern
              id="blueprint-grid"
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke="rgba(56, 189, 248, 0.08)"
                strokeWidth="1"
              />
            </pattern>
            <marker
              id="flow-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
            </marker>
          </defs>

          {/* Outer floorplan backdrop */}
          <rect
            x="10"
            y="10"
            width="720"
            height="402"
            rx="16"
            fill="url(#blueprint-grid)"
            stroke="rgba(56, 189, 248, 0.25)"
            strokeWidth="1.5"
          />

          {/* Blueprint title */}
          <text
            x="28"
            y="36"
            fill="#64748b"
            fontSize="11"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="1.6"
          >
            VENUE FLOORPLAN • REAL-TIME DENSITY HEATMAP
          </text>

          {/* Entry/Exit exterior markers */}
          <text
            x="102"
            y="98"
            textAnchor="middle"
            fill="#38bdf8"
            fontSize="10"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="1"
          >
            INBOUND GATE
          </text>
          <text
            x="638"
            y="98"
            textAnchor="middle"
            fill="#818cf8"
            fontSize="10"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="1"
          >
            EGRESS GATE
          </text>

          {/* Corridor / crowd flow paths */}
          <line
            x1="176"
            y1="170"
            x2="222"
            y2="170"
            stroke="#38bdf8"
            strokeWidth="2.5"
            strokeDasharray="6 6"
            className="animate-flow-dash"
            markerEnd="url(#flow-arrow)"
          />
          <line
            x1="370"
            y1="220"
            x2="370"
            y2="256"
            stroke="#38bdf8"
            strokeWidth="2.5"
            strokeDasharray="6 6"
            className="animate-flow-dash"
            markerEnd="url(#flow-arrow)"
          />
          <line
            x1="514"
            y1="170"
            x2="560"
            y2="170"
            stroke="#38bdf8"
            strokeWidth="2.5"
            strokeDasharray="6 6"
            className="animate-flow-dash"
            markerEnd="url(#flow-arrow)"
          />
          <path
            d="M 514 309 L 610 309 Q 638 309 638 281 L 638 232"
            fill="none"
            stroke="#38bdf8"
            strokeOpacity="0.7"
            strokeWidth="2"
            strokeDasharray="6 6"
            className="animate-flow-dash"
            markerEnd="url(#flow-arrow)"
          />

          {/* Interactive Zone Rectangles */}
          {Object.entries(ZONE_RECTS).map(([id, rect]) => {
            const zone = zoneById[id];
            if (!zone) return null;
            const meta = getStatusMeta(zone.status);
            const isSelected = selectedZoneId === id;
            const cx = rect.x + rect.w / 2;
            const isCompact = rect.h < 110;

            return (
              <g
                key={id}
                onClick={() => onSelectZone?.(id)}
                className="cursor-pointer transition-opacity hover:opacity-95"
                role="button"
                tabIndex={0}
                aria-label={`${zone.name}: ${zone.count} of ${zone.capacity} people, ${zone.density}% density (${meta.label})`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectZone?.(id);
                  }
                }}
              >
                {/* Glow ring when red or selected */}
                {(zone.status === 'overcrowded' || isSelected) && (
                  <rect
                    x={rect.x - 4}
                    y={rect.y - 4}
                    width={rect.w + 8}
                    height={rect.h + 8}
                    rx="16"
                    fill="none"
                    stroke={zone.status === 'overcrowded' ? '#f43f5e' : '#22d3ee'}
                    strokeWidth="2"
                    strokeOpacity={zone.status === 'overcrowded' ? 0.65 : 0.75}
                    strokeDasharray={isSelected && zone.status !== 'overcrowded' ? '6 4' : undefined}
                  />
                )}

                <rect
                  x={rect.x}
                  y={rect.y}
                  width={rect.w}
                  height={rect.h}
                  rx="12"
                  fill={meta.mapFill}
                  stroke={meta.mapStroke}
                  strokeWidth={isSelected ? '3' : '2'}
                />

                {/* Camera badge */}
                <rect
                  x={rect.x + 10}
                  y={rect.y + 10}
                  width={zone.source === 'live' ? 68 : 56}
                  height="18"
                  rx="5"
                  fill="rgba(6, 10, 20, 0.8)"
                  stroke="rgba(148, 163, 184, 0.25)"
                />
                <text
                  x={rect.x + 16}
                  y={rect.y + 22.5}
                  fill={zone.source === 'live' ? '#22d3ee' : '#cbd5e1'}
                  fontSize="9.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="600"
                >
                  {zone.source === 'live' ? 'LIVE AI' : zone.code}
                </text>

                {/* Status pill */}
                <circle
                  cx={rect.x + rect.w - 18}
                  cy={rect.y + 19}
                  r="5"
                  fill={meta.strokeHex}
                />

                {/* Zone Name */}
                <text
                  x={cx}
                  y={isCompact ? rect.y + 44 : rect.labelY}
                  textAnchor="middle"
                  fill="#f8fafc"
                  fontSize={id === 'main-hall' ? '18' : '15'}
                  fontWeight="700"
                  fontFamily="Inter, sans-serif"
                >
                  {zone.name}
                </text>

                {/* Density readout */}
                <text
                  x={cx}
                  y={isCompact ? rect.y + 69 : rect.labelY + 30}
                  textAnchor="middle"
                  fill={meta.strokeHex}
                  fontSize={id === 'main-hall' ? '26' : '22'}
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {zone.density.toFixed(0)}%
                </text>

                {/* People count / capacity */}
                <text
                  x={cx}
                  y={isCompact ? rect.y + 87 : rect.labelY + 51}
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize="11.5"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {zone.count} / {zone.capacity} people
                </text>
              </g>
            );
          })}

          {/* Legend — neatly below Food Court */}
          <g transform="translate(28, 378)">
            <circle cx="8" cy="8" r="5" fill="#10b981" />
            <text x="20" y="12" fill="#94a3b8" fontSize="11.5" fontFamily="Inter, sans-serif">
              Safe (&lt;60%)
            </text>
            <circle cx="118" cy="8" r="5" fill="#f59e0b" />
            <text x="130" y="12" fill="#94a3b8" fontSize="11.5" fontFamily="Inter, sans-serif">
              Moderate (60–85%)
            </text>
            <circle cx="272" cy="8" r="5" fill="#f43f5e" />
            <text x="284" y="12" fill="#94a3b8" fontSize="11.5" fontFamily="Inter, sans-serif">
              Overcrowded (&gt;85%)
            </text>
          </g>
        </svg>
      </div>
      <p className="text-xs text-slate-400">
        Click any zone on the map to highlight its telemetry card. Animated arrows indicate primary crowd movement paths.
      </p>
    </div>
  );
}
