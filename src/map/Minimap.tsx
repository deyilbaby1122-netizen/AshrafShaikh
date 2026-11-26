import { SECRET_CRYSTALS } from '../data/portfolioData';
import { HudTelemetry } from '../world/WorldCanvas';
import { BRIDGES, DESTINATIONS, ROAD_CURVES } from '../world/worldLayout';

interface MinimapProps {
  telemetry: HudTelemetry;
  collectedSecrets: string[];
  onOpenFullMap: () => void;
}

const MAP_EXTENT = 108;

function toMapCoord(val: number): number {
  return ((val + MAP_EXTENT) / (MAP_EXTENT * 2)) * 200;
}

export function Minimap({ telemetry, collectedSecrets, onOpenFullMap }: MinimapProps) {
  const playerX = toMapCoord(telemetry.x);
  const playerY = toMapCoord(telemetry.z);
  // Car yaw = 0 faces -Z (up on map, 0 deg in SVG)
  const headingDeg = (-telemetry.yaw * 180) / Math.PI;

  return (
    <button
      type="button"
      onClick={onOpenFullMap}
      title="Open World Map (M)"
      className="group relative flex flex-col items-center overflow-hidden rounded-xl border border-slate-700/80 bg-[#0b1320]/92 p-1.5 shadow-xl transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer"
    >
      <svg viewBox="0 0 200 200" className="h-32 w-32 sm:h-36 sm:w-36 rounded-lg bg-[#0d4a7a]">
        {/* Island landmass silhouette */}
        <circle cx="100" cy="100" r="88" fill="#d96c40" stroke="#f7cfa4" strokeWidth="3.5" />

        {/* Lagoon channel */}
        <path
          d="M 78 36 Q 82 100 76 164"
          fill="none"
          stroke="#1d8fe1"
          strokeWidth="12"
          strokeLinecap="round"
        />

        {/* Road network generated from worldLayout */}
        {ROAD_CURVES.map((road) => {
          const d = road.samples2D
            .map(([x, z], idx) => `${idx === 0 ? 'M' : 'L'} ${toMapCoord(x).toFixed(1)} ${toMapCoord(z).toFixed(1)}`)
            .join(' ');
          return (
            <path
              key={road.id}
              d={d}
              fill="none"
              stroke={road.isDirt ? '#a88963' : '#475569'}
              strokeWidth={road.isDirt ? 3 : 5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          );
        })}

        {/* Bridges */}
        {BRIDGES.map((b) => (
          <rect
            key={b.id}
            x={toMapCoord(b.xCenter - b.length * 0.5)}
            y={toMapCoord(b.zCenter - b.width * 0.5)}
            width={(b.length / (MAP_EXTENT * 2)) * 200}
            height={(b.width / (MAP_EXTENT * 2)) * 200}
            rx="1.5"
            fill="#b45309"
          />
        ))}

        {/* Uncollected Secret Crystals */}
        {SECRET_CRYSTALS.filter((s) => !collectedSecrets.includes(s.id)).map((s) => (
          <circle
            key={s.id}
            cx={toMapCoord(s.x)}
            cy={toMapCoord(s.z)}
            r="2.4"
            fill="#fbbf24"
            opacity="0.7"
          />
        ))}

        {/* Interactive Destinations */}
        {DESTINATIONS.map((dest) => (
          <g key={dest.id} transform={`translate(${toMapCoord(dest.x)}, ${toMapCoord(dest.z)})`}>
            <circle r="5.5" fill={dest.color} stroke="#0f172a" strokeWidth="1.5" />
          </g>
        ))}

        {/* Player Position & Heading Arrow */}
        <g transform={`translate(${playerX}, ${playerY}) rotate(${headingDeg})`}>
          <polygon points="0,-7.5 5,5.5 0,2.5 -5,5.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.2" />
        </g>
      </svg>

      <div className="mt-1 flex w-full items-center justify-between px-1 text-[11px] font-medium text-slate-300">
        <span>World Map</span>
        <span className="font-mono-num text-amber-400">M</span>
      </div>
    </button>
  );
}
