import { useEffect, useState } from 'react';
import { ArrowRight, Compass, Gamepad2 } from 'lucide-react';
import { motion } from 'motion/react';

interface LoadingScreenProps {
  sceneReady: boolean;
  onStart: () => void;
}

export function LoadingScreen({ sceneReady, onStart }: LoadingScreenProps) {
  const [progress, setProgress] = useState(18);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setProgress((prev) => {
        if (sceneReady) {
          return Math.min(100, prev + 22);
        }
        return Math.min(88, prev + 9);
      });
    }, 90);
    return () => window.clearInterval(interval);
  }, [sceneReady]);

  const canStart = progress >= 100 || sceneReady;

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#09111d] px-6 text-center"
    >
      <div className="w-full max-w-xl">
        <div className="mb-3 text-xs font-semibold uppercase tracking-[0.26em] text-amber-400">
          Interactive 3D Portfolio World
        </div>

        <h1 className="font-display text-5xl font-extrabold tracking-tight text-white sm:text-7xl">
          ASHRAF
        </h1>
        <p className="mt-2 font-display text-lg font-medium tracking-[0.18em] text-slate-300 sm:text-xl">
          FRONT-END DEVELOPER
        </p>

        <p className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-slate-400">
          Drive across the island to explore projects, technologies, and my developer story. Every landmark is an interactive destination.
        </p>

        {/* Loading Progress */}
        <div className="mx-auto mt-8 max-w-sm">
          <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-400">
            <span>{canStart ? 'World Ready' : 'Preparing 3D Island'}</span>
            <span className="font-mono-num text-amber-400">{Math.min(100, progress)}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-amber-500 transition-all duration-150"
              style={{ width: `${Math.min(100, progress)}%` }}
            />
          </div>
        </div>

        {/* Start Action */}
        <div className="mt-8 flex flex-col items-center gap-5">
          <button
            type="button"
            onClick={onStart}
            disabled={!canStart}
            className="inline-flex items-center gap-3 rounded-xl bg-amber-500 px-7 py-3.5 text-sm font-bold text-slate-950 shadow-xl transition-all hover:bg-amber-400 active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            <Compass className="h-4 w-4" />
            <span>Start Exploring</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          {/* Compact Controls Preview */}
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Gamepad2 className="h-3.5 w-3.5 text-slate-500" />
              WASD / Arrows to Drive
            </span>
            <span aria-hidden="true">·</span>
            <span>Shift to Boost</span>
            <span aria-hidden="true">·</span>
            <span>E to Explore</span>
            <span aria-hidden="true">·</span>
            <span>M for Map</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
