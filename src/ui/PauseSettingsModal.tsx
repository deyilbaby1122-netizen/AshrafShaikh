import {
  Car,
  Clock,
  Map as MapIcon,
  Moon,
  Music,
  Play,
  RotateCcw,
  Sliders,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  AppSettings,
  GraphicsQuality,
  MUSIC_TRACKS,
  TimeMode,
} from '../settings/settingsTypes';

interface PauseSettingsModalProps {
  settings: AppSettings;
  showTouchControls: boolean;
  onToggleTouchControls: () => void;
  onUpdateSettings: (next: Partial<AppSettings>) => void;
  onResume: () => void;
  onRespawn: () => void;
  onOpenMap: () => void;
  onOpenGarage: () => void;
}

export function PauseSettingsModal({
  settings,
  showTouchControls,
  onToggleTouchControls,
  onUpdateSettings,
  onResume,
  onRespawn,
  onOpenMap,
  onOpenGarage,
}: PauseSettingsModalProps) {
  const qualities: { id: GraphicsQuality; label: string }[] = [
    { id: 'high', label: 'High' },
    { id: 'balanced', label: 'Balanced' },
    { id: 'low', label: 'Low' },
  ];

  const timeModes: { id: TimeMode; label: string }[] = [
    { id: 'auto', label: 'Auto Cycle' },
    { id: 'day', label: 'Daylight' },
    { id: 'night', label: 'Night' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Pause and Settings"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.16 }}
        className="flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-slate-700/80 bg-[#0e1624] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Sliders className="h-4 w-4 text-amber-400" />
            <h2 className="font-display text-lg font-bold text-white">Game Menu & Settings</h2>
          </div>
          <button
            type="button"
            onClick={onResume}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
            aria-label="Resume"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 overflow-y-auto p-6 panel-scroll">
          <div className="grid grid-cols-1 gap-2.5">
            <button
              type="button"
              onClick={onResume}
              className="flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-3 text-sm font-bold text-slate-950 hover:bg-amber-400 cursor-pointer"
            >
              <Play className="h-4 w-4" />
              Resume Exploring
            </button>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={onOpenGarage}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 cursor-pointer"
              >
                <Car className="h-3.5 w-3.5 text-amber-400" />
                Vehicles
              </button>
              <button
                type="button"
                onClick={onRespawn}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Respawn
              </button>
              <button
                type="button"
                onClick={onOpenMap}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 cursor-pointer"
              >
                <MapIcon className="h-3.5 w-3.5" />
                Map
              </button>
            </div>
          </div>

          {/* Music & Track Selector */}
          <div className="space-y-2.5 border-t border-slate-800 pt-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                <Music className="h-3.5 w-3.5 text-violet-400" />
                Background Music
              </span>
              <button
                type="button"
                onClick={() => onUpdateSettings({ musicEnabled: !settings.musicEnabled })}
                className={`rounded-md px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                  settings.musicEnabled
                    ? 'bg-violet-500/20 text-violet-300'
                    : 'bg-slate-800 text-slate-500'
                }`}
              >
                {settings.musicEnabled ? 'On' : 'Off'}
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-900 p-1">
              {MUSIC_TRACKS.map((track) => {
                const active = settings.musicTrack === track.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ musicTrack: track.id, musicEnabled: true })
                    }
                    className={`rounded-lg py-2 px-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-violet-500 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {track.name.split(' ')[1] ?? track.name}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[11px] text-slate-400">Volume</span>
              <input
                type="range"
                min={0.1}
                max={1}
                step={0.05}
                value={settings.musicVolume}
                onChange={(e) => onUpdateSettings({ musicVolume: Number(e.target.value) })}
                className="w-full accent-violet-500 cursor-pointer"
              />
            </div>
          </div>

          {/* Day / Night Cycle */}
          <div className="space-y-2 border-t border-slate-800 pt-4">
            <div className="text-xs font-semibold text-slate-300">Day / Night Cycle</div>
            <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-900 p-1">
              {timeModes.map((mode) => {
                const active = settings.timeMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => onUpdateSettings({ timeMode: mode.id })}
                    className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-amber-500 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {mode.id === 'auto' && <Clock className="h-3.5 w-3.5" />}
                    {mode.id === 'day' && <Sun className="h-3.5 w-3.5" />}
                    {mode.id === 'night' && <Moon className="h-3.5 w-3.5" />}
                    {mode.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Graphics Quality */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-300">Graphics Quality</div>
            <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-900 p-1">
              {qualities.map((q) => {
                const active = settings.graphicsQuality === q.id;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => onUpdateSettings({ graphicsQuality: q.id })}
                    className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-amber-500 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {q.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Camera Distance */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-300">Camera Distance</span>
              <span className="font-mono-num text-amber-400">
                {settings.cameraDistance.toFixed(1)}m
              </span>
            </div>
            <input
              type="range"
              min={8}
              max={20}
              step={0.5}
              value={settings.cameraDistance}
              onChange={(e) => onUpdateSettings({ cameraDistance: Number(e.target.value) })}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>

          {/* Toggles */}
          <div className="space-y-2.5 border-t border-slate-800 pt-4">
            <button
              type="button"
              onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
              className="flex w-full items-center justify-between rounded-xl border border-slate-800 bg-slate-900/75 px-4 py-2.5 text-xs font-semibold text-slate-200 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                {settings.soundEnabled ? (
                  <Volume2 className="h-4 w-4 text-emerald-400" />
                ) : (
                  <VolumeX className="h-4 w-4 text-slate-500" />
                )}
                Master Audio (Music & SFX)
              </span>
              <span className={settings.soundEnabled ? 'text-emerald-400' : 'text-slate-500'}>
                {settings.soundEnabled ? 'On' : 'Off'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onUpdateSettings({ showControlsHint: !settings.showControlsHint })}
              className="flex w-full items-center justify-between rounded-xl border border-slate-800 bg-slate-900/75 px-4 py-2.5 text-xs font-semibold text-slate-200 cursor-pointer"
            >
              <span>Controls Guide Overlay</span>
              <span className={settings.showControlsHint ? 'text-amber-400' : 'text-slate-500'}>
                {settings.showControlsHint ? 'Shown' : 'Hidden'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleTouchControls}
              className="flex w-full items-center justify-between rounded-xl border border-slate-800 bg-slate-900/75 px-4 py-2.5 text-xs font-semibold text-slate-200 cursor-pointer"
            >
              <span>On-Screen Touch Controls</span>
              <span className={showTouchControls ? 'text-amber-400' : 'text-slate-500'}>
                {showTouchControls ? 'Enabled' : 'Auto'}
              </span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
