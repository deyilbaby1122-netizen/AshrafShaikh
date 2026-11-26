import { MapPin, Navigation, X } from 'lucide-react';
import { motion } from 'motion/react';
import { SECRET_CRYSTALS } from '../data/portfolioData';
import { HudTelemetry } from '../world/WorldCanvas';
import { BRIDGES, DestinationId, DESTINATIONS, ROAD_CURVES } from '../world/worldLayout';

interface WorldMapModalProps {
  telemetry: HudTelemetry;
  collectedSecrets: string[];
  onClose: () => void;
  onTeleportTo: (destId: DestinationId) => void;
}

const MAP_EXTENT = 108;

function toCoord(val: number): number {
  return ((val + MAP_EXTENT) / (MAP_EXTENT * 2)) * 500;
}

export function WorldMapModal({
  telemetry,
  collectedSecrets,
  onClose,
  onTeleportTo,
}: WorldMapModalProps) {
  const playerX = toCoord(telemetry.x);
  const playerY = toCoord(telemetry.z);
  const headingDeg = (-telemetry.yaw * 180) / Math.PI;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="World Map"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.18 }}
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-700/80 bg-[#0e1624] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div>
            <h2 className="font-display text-xl font-bold text-white">Island Navigation Map</h2>
            <p className="text-xs text-slate-400">
              Drive to any landmark or select a destination below to quick-travel.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white cursor-pointer"
            aria-label="Close Map"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid flex-1 grid-cols-1 gap-5 overflow-y-auto p-5 lg:grid-cols-[1.25fr_1fr] panel-scroll">
          {/* Interactive Map Canvas */}
          <div className="flex items-center justify-center rounded-xl border border-slate-800 bg-[#0d4a7a] p-3">
            <svg viewBox="0 0 500 500" className="aspect-square w-full max-w-[460px]">
              {/* Ocean grid lines */}
              <defs>
                <pattern id="mapGrid" width="50" height="50" patternUnits="userSpaceOnUse">
                  <path
                    d="M 50 0 L 0 0 0 50"
                    fill="none"
                    stroke="rgba(255,255,255,0.06)"
                    strokeWidth="1"
                  />
                </pattern>
              </defs>
              <rect width="500" height="500" fill="url(#mapGrid)" />

              {/* Island coastline */}
              <circle cx="250" cy="250" r="222" fill="#d96c40" stroke="#f7cfa4" strokeWidth="9" />

              {/* Lagoon */}
              <path
                d="M 196 84 Q 204 250 190 412"
                fill="none"
                stroke="#1d8fe1"
                strokeWidth="30"
                strokeLinecap="round"
              />

              {/* Roads */}
              {ROAD_CURVES.map((road) => {
                const d = road.samples2D
                  .map(([x, z], idx) => `${idx === 0 ? 'M' : 'L'} ${toCoord(x).toFixed(1)} ${toCoord(z).toFixed(1)}`)
                  .join(' ');
                return (
                  <path
                    key={road.id}
                    d={d}
                    fill="none"
                    stroke={road.isDirt ? '#b86839' : '#332b2d'}
                    strokeWidth={road.isDirt ? 7 : 12}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                );
              })}

              {/* Bridges */}
              {BRIDGES.map((b) => (
                <rect
                  key={b.id}
                  x={toCoord(b.xCenter - b.length * 0.5)}
                  y={toCoord(b.zCenter - b.width * 0.5)}
                  width={(b.length / (MAP_EXTENT * 2)) * 500}
                  height={(b.width / (MAP_EXTENT * 2)) * 500}
                  rx="3"
                  fill="#b45309"
                  stroke="#fbbf24"
                  strokeWidth="1.5"
                />
              ))}

              {/* Secret Crystals */}
              {SECRET_CRYSTALS.map((s) => {
                const found = collectedSecrets.includes(s.id);
                return (
                  <g key={s.id} transform={`translate(${toCoord(s.x)}, ${toCoord(s.z)})`}>
                    <polygon
                      points="0,-7 6,0 0,7 -6,0"
                      fill={found ? '#475569' : '#fbbf24'}
                      stroke="#0f172a"
                      strokeWidth="1.5"
                    />
                  </g>
                );
              })}

              {/* Destinations */}
              {DESTINATIONS.map((dest) => {
                const mx = toCoord(dest.x);
                const my = toCoord(dest.z);
                return (
                  <g
                    key={dest.id}
                    transform={`translate(${mx}, ${my})`}
                    onClick={() => onTeleportTo(dest.id)}
                    className="cursor-pointer"
                  >
                    <circle r="13" fill={dest.color} stroke="#0f172a" strokeWidth="3" />
                    <text
                      y="25"
                      textAnchor="middle"
                      fill="#f8fafc"
                      fontSize="12"
                      fontWeight="700"
                      style={{ paintOrder: 'stroke', stroke: '#0f172a', strokeWidth: '3px' }}
                    >
                      {dest.shortLabel}
                    </text>
                  </g>
                );
              })}

              {/* Player Marker */}
              <g transform={`translate(${playerX}, ${playerY}) rotate(${headingDeg})`}>
                <circle r="14" fill="rgba(255,255,255,0.22)" />
                <polygon
                  points="0,-13 9,9 0,4 -9,9"
                  fill="#ffffff"
                  stroke="#0f172a"
                  strokeWidth="2"
                />
              </g>
            </svg>
          </div>

          {/* Destination Directory & Quick Travel */}
          <div className="flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-slate-400">
                <span>Destinations</span>
                <span className="font-mono-num">
                  Secrets {collectedSecrets.length} / {SECRET_CRYSTALS.length}
                </span>
              </div>
              <div className="space-y-2">
                {DESTINATIONS.map((dest) => (
                  <button
                    key={dest.id}
                    type="button"
                    onClick={() => onTeleportTo(dest.id)}
                    className="flex w-full items-center justify-between rounded-xl border border-slate-800 bg-slate-900/75 px-3.5 py-2.5 text-left transition-colors hover:border-slate-600 hover:bg-slate-800/80 cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-950"
                        style={{ backgroundColor: dest.color }}
                      >
                        <MapPin className="h-4 w-4" />
                      </span>
                      <div>
                        <div className="text-sm font-semibold text-white">{dest.name}</div>
                        <div className="text-xs text-slate-400">{dest.areaTag}</div>
                      </div>
                    </div>
                    <span className="flex items-center gap-1.5 text-xs font-medium text-amber-400">
                      <Navigation className="h-3.5 w-3.5" />
                      Go
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3 text-xs text-slate-400">
              White arrow marks your current vehicle position and heading. Golden diamonds indicate undiscovered secrets across the island.
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
