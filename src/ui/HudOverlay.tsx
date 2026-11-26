import { useState } from 'react';
import {
  Camera,
  Car,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Keyboard,
  LayoutGrid,
  Map as MapIcon,
  Moon,
  Music,
  Plane,
  RotateCcw,
  Settings,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { SECRET_CRYSTALS } from '../data/portfolioData';
import { Minimap } from '../map/Minimap';
import { AppSettings, MUSIC_TRACKS } from '../settings/settingsTypes';
import { HudTelemetry } from '../world/WorldCanvas';
import { DestinationId, DESTINATIONS } from '../world/worldLayout';

interface HudOverlayProps {
  telemetry: HudTelemetry;
  activeZoneId: DestinationId | null;
  collectedSecrets: string[];
  recentSecretTitle: string | null;
  settings: AppSettings;
  isTouchDevice: boolean;
  onOpenZone: (zoneId: DestinationId) => void;
  onOpenMap: () => void;
  onOpenGarage: () => void;
  onToggleFlyingCar: () => void;
  onCycleMusic: () => void;
  onCycleTimeMode: () => void;
  onRespawn: () => void;
  onResetCamera: () => void;
  onToggleSound: () => void;
  onOpenSettings: () => void;
}

export function HudOverlay({
  telemetry,
  activeZoneId,
  collectedSecrets,
  recentSecretTitle,
  settings,
  isTouchDevice,
  onOpenZone,
  onOpenMap,
  onOpenGarage,
  onToggleFlyingCar,
  onCycleMusic,
  onCycleTimeMode,
  onRespawn,
  onResetCamera,
  onToggleSound,
  onOpenSettings,
}: HudOverlayProps) {
  const [isToolbarOpen, setIsToolbarOpen] = useState(false);
  const [isControlsOpen, setIsControlsOpen] = useState(false);

  const activeZone = activeZoneId ? DESTINATIONS.find((d) => d.id === activeZoneId) : null;
  const currentTrack = MUSIC_TRACKS.find((t) => t.id === settings.musicTrack) ?? MUSIC_TRACKS[0];
  const isFlyingModel = settings.carModel === 'flying';

  let nearestDest = DESTINATIONS[0];
  let nearestDist = Infinity;
  for (const d of DESTINATIONS) {
    const dist = Math.hypot(telemetry.x - d.x, telemetry.z - d.z);
    if (dist < nearestDist) {
      nearestDist = dist;
      nearestDest = d;
    }
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-5">
      {/* Top Row: Identity + Location (Left) & Minimap + Collapsible Toolbar (Right) */}
      <div className="flex items-start justify-between gap-4">
        <div className="pointer-events-auto flex flex-col gap-2">
          <div className="rounded-xl border border-slate-700/80 bg-[#0b1320]/90 px-4 py-2.5 shadow-lg">
            <div className="flex items-baseline gap-2.5">
              <span className="font-display text-base font-extrabold tracking-tight text-white">
                ASHRAF
              </span>
              <span className="text-xs font-medium text-amber-400 whitespace-nowrap">
                Front-End Developer
              </span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span>{activeZone ? activeZone.name : `Near ${nearestDest.name}`}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num text-slate-300">
                {telemetry.timeLabel} {telemetry.phaseLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num text-slate-300">
                {collectedSecrets.length}/{SECRET_CRYSTALS.length} Secrets
              </span>
            </div>
          </div>

          {recentSecretTitle && (
            <div className="flex items-center gap-2 rounded-xl border border-amber-400/50 bg-amber-950/90 px-3.5 py-2 text-xs font-semibold text-amber-200 shadow-lg">
              <Sparkles className="h-4 w-4 text-amber-400 shrink-0" />
              <span>Secret Discovered: {recentSecretTitle}</span>
            </div>
          )}
        </div>

        {/* Top-Right Minimap & One-Button Collapsible Toolbar */}
        <div className="pointer-events-auto flex flex-col items-end gap-2">
          <Minimap
            telemetry={telemetry}
            collectedSecrets={collectedSecrets}
            onOpenFullMap={onOpenMap}
          />

          <div className="flex flex-col items-end gap-1.5">
            <button
              type="button"
              onClick={() => setIsToolbarOpen((prev) => !prev)}
              className="flex h-9 items-center gap-2 rounded-xl border border-slate-700/80 bg-[#0b1320]/92 px-3 text-xs font-semibold text-slate-200 shadow-lg transition-colors hover:border-amber-400/60 hover:text-white cursor-pointer"
              aria-expanded={isToolbarOpen}
              aria-label={isToolbarOpen ? 'Minimize quick tools bar' : 'Open quick tools bar'}
            >
              <LayoutGrid className="h-3.5 w-3.5 text-amber-400" />
              <span>{isToolbarOpen ? 'Hide Tools' : 'Tools'}</span>
              {isToolbarOpen ? (
                <ChevronUp className="h-3.5 w-3.5 text-slate-400" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              )}
            </button>

            {isToolbarOpen && (
              <div className="flex max-w-[270px] flex-wrap items-center justify-end gap-1 rounded-xl border border-slate-700/80 bg-[#0b1320]/94 p-1.5 shadow-xl sm:max-w-none">
                <button
                  type="button"
                  onClick={onCycleMusic}
                  title={`Music: ${settings.musicEnabled ? currentTrack.name : 'Off'} (B)`}
                  className="flex h-9 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 hover:text-white cursor-pointer"
                  aria-label="Cycle Music Track"
                >
                  <Music
                    className={`h-4 w-4 ${
                      settings.musicEnabled && settings.soundEnabled
                        ? 'text-violet-400'
                        : 'text-slate-500'
                    }`}
                  />
                  <span className="hidden sm:inline">
                    {settings.musicEnabled
                      ? currentTrack.name.split(' ')[1] ?? currentTrack.name
                      : 'Music Off'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onCycleTimeMode}
                  title={`Time Cycle: ${settings.timeMode.toUpperCase()} (N)`}
                  className="flex h-9 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 hover:text-white cursor-pointer"
                  aria-label="Cycle Time Mode"
                >
                  {settings.timeMode === 'auto' ? (
                    <Clock className="h-4 w-4 text-emerald-400" />
                  ) : settings.timeMode === 'night' ? (
                    <Moon className="h-4 w-4 text-sky-400" />
                  ) : (
                    <Sun className="h-4 w-4 text-amber-400" />
                  )}
                  <span className="hidden sm:inline capitalize">{settings.timeMode}</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleFlyingCar}
                  title={
                    isFlyingModel
                      ? 'Switch to Monster Truck'
                      : 'Switch to Sky Cruiser (Flying Car)'
                  }
                  className={`flex h-9 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold transition-colors cursor-pointer ${
                    isFlyingModel
                      ? 'bg-cyan-500/20 text-cyan-300'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                  aria-label="Toggle Flying Car"
                >
                  <Plane className="h-4 w-4 text-cyan-400" />
                  <span className="hidden sm:inline">{isFlyingModel ? 'Flying' : 'Fly'}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenGarage}
                  title="Vehicle Garage (V)"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
                  aria-label="Change Vehicle"
                >
                  <Car className="h-4 w-4 text-amber-400" />
                </button>
                <button
                  type="button"
                  onClick={onOpenMap}
                  title="World Map (M)"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
                  aria-label="Open World Map"
                >
                  <MapIcon className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onRespawn}
                  title="Respawn & Reset Plaza Letters (R)"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
                  aria-label="Respawn Vehicle"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onResetCamera}
                  title="Reset Camera (C)"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
                  aria-label="Reset Camera"
                >
                  <Camera className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onToggleSound}
                  title={settings.soundEnabled ? 'Mute Audio' : 'Enable Audio'}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
                  aria-label="Toggle Sound"
                >
                  {settings.soundEnabled ? (
                    <Volume2 className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <VolumeX className="h-4 w-4 text-slate-500" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={onOpenSettings}
                  title="Pause & Settings (Esc)"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
                  aria-label="Pause and Settings"
                >
                  <Settings className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row: Minimized Controls Button / Expandable Instruction Bar (Left) + Interaction Prompt & Speedometer (Right) */}
      <div className="flex items-end justify-between gap-4">
        {!isTouchDevice && settings.showControlsHint ? (
          <div className="pointer-events-auto hidden md:flex flex-col items-start gap-2">
            {isControlsOpen ? (
              <div className="flex flex-col gap-1.5 rounded-xl border border-slate-700/80 bg-[#0b1320]/94 px-3.5 py-2.5 text-[11px] text-slate-300 shadow-xl">
                <div className="flex items-center justify-between gap-4 border-b border-slate-800 pb-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Controls Guide
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsControlsOpen(false)}
                    className="flex h-5 w-5 items-center justify-center rounded text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
                    aria-label="Minimize controls guide"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono-num font-bold text-amber-400">WASD / Arrows</span>
                  <span className="text-slate-400">
                    {isFlyingModel ? 'Fly Forward / Turn' : 'Drive (Land & Water)'}
                  </span>
                  {isFlyingModel && (
                    <>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span className="font-mono-num font-bold text-cyan-400">Q / F</span>
                      <span className="text-slate-400">Fly Up / Down</span>
                    </>
                  )}
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="font-mono-num font-bold text-sky-400">Shift</span>
                  <span className="text-slate-400">Boost</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono-num font-bold text-emerald-400">E</span>
                  <span className="text-slate-400">Explore</span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="font-mono-num font-bold text-violet-400">B</span>
                  <span className="text-slate-400">Music</span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="font-mono-num font-bold text-slate-200">N</span>
                  <span className="text-slate-400">Day/Night</span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="font-mono-num font-bold text-slate-200">V</span>
                  <span className="text-slate-400">Vehicles</span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="font-mono-num font-bold text-slate-200">M</span>
                  <span className="text-slate-400">Map</span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="font-mono-num font-bold text-slate-200">R</span>
                  <span className="text-slate-400">Respawn</span>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsControlsOpen(true)}
                className="flex h-9 items-center gap-2 rounded-xl border border-slate-700/80 bg-[#0b1320]/90 px-3 text-xs font-semibold text-slate-200 shadow-lg transition-colors hover:border-amber-400/60 hover:text-white cursor-pointer"
                aria-expanded={false}
                aria-label="Open controls instruction bar"
              >
                <Keyboard className="h-3.5 w-3.5 text-amber-400" />
                <span>Controls</span>
                <ChevronUp className="h-3.5 w-3.5 text-slate-400" />
              </button>
            )}
          </div>
        ) : (
          <div />
        )}

        <div
          className={`flex flex-col items-center gap-2.5 ${
            isTouchDevice ? 'mx-auto mb-28 sm:mb-24' : 'mx-auto md:mx-0'
          }`}
        >
          {activeZone && !isTouchDevice && (
            <button
              type="button"
              onClick={() => onOpenZone(activeZone.id)}
              className="pointer-events-auto flex items-center gap-3 rounded-xl border border-amber-400/70 bg-[#0b1320]/95 px-5 py-3 text-left shadow-2xl transition-transform hover:scale-[1.02] cursor-pointer"
            >
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-950"
                style={{ backgroundColor: activeZone.color }}
              >
                <Compass className="h-4 w-4" />
              </span>
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {activeZone.areaTag} · {activeZone.name}
                </div>
                <div className="text-sm font-bold text-white">
                  Press <span className="font-mono-num text-amber-400">E</span> to explore
                </div>
              </div>
            </button>
          )}

          <div className="flex items-center gap-4 rounded-xl border border-slate-700/80 bg-[#0b1320]/90 px-4 py-2 shadow-lg">
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono-num text-xl font-bold text-white">
                {telemetry.speedKmh}
              </span>
              <span className="text-[11px] font-medium text-slate-400">km/h</span>
            </div>

            {isFlyingModel && (
              <>
                <div className="h-5 w-px bg-slate-700" />
                <div className="flex items-baseline gap-1">
                  <span className="text-[10px] font-semibold uppercase text-cyan-400">ALT</span>
                  <span className="font-mono-num text-sm font-bold text-cyan-200">
                    {telemetry.altitude}m
                  </span>
                </div>
              </>
            )}

            {telemetry.isOnWater && !telemetry.isFlying && (
              <>
                <div className="h-5 w-px bg-slate-700" />
                <span className="text-xs font-semibold text-cyan-300">Water</span>
              </>
            )}

            <div className="h-5 w-px bg-slate-700" />

            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <span>Boost</span>
                <span className="font-mono-num text-sky-400">{telemetry.boostEnergy}%</span>
              </div>
              <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full transition-all duration-75 ${
                    telemetry.isBoosting ? 'bg-amber-400' : 'bg-sky-400'
                  }`}
                  style={{ width: `${telemetry.boostEnergy}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
