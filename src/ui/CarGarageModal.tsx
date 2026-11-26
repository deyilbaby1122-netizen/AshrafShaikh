import { Car, Check, X } from 'lucide-react';
import { motion } from 'motion/react';
import {
  CAR_COLORS,
  CAR_MODELS,
  CarModelId,
} from '../settings/settingsTypes';

interface CarGarageModalProps {
  carModel: CarModelId;
  carColor: string;
  onSelectModel: (model: CarModelId) => void;
  onSelectColor: (color: string) => void;
  onClose: () => void;
}

export function CarGarageModal({
  carModel,
  carColor,
  onSelectModel,
  onSelectColor,
  onClose,
}: CarGarageModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/55 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Vehicle Garage"
    >
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.18 }}
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-700/80 bg-[#0e1624] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Car className="h-5 w-5 text-amber-400" />
            <div>
              <h2 className="font-display text-lg font-bold text-white">Change Vehicle</h2>
              <p className="text-xs text-slate-400">
                Choose your vehicle style and paint finish.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
            aria-label="Close Garage"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {/* Car Model Selector */}
          <div className="space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Vehicle Model
            </div>
            <div className="grid max-h-[38vh] grid-cols-1 gap-2 overflow-y-auto pr-1 panel-scroll">
              {CAR_MODELS.map((model) => {
                const selected = carModel === model.id;
                return (
                  <button
                    key={model.id}
                    type="button"
                    onClick={() => onSelectModel(model.id)}
                    className={`flex items-center justify-between rounded-xl border px-4 py-2.5 text-left transition-colors cursor-pointer ${
                      selected
                        ? 'border-amber-400 bg-slate-800/90'
                        : 'border-slate-800 bg-slate-900/70 hover:border-slate-700 hover:bg-slate-800/60'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-bold text-white">{model.name}</div>
                      <div className="mt-0.5 text-xs text-slate-400">{model.tagline}</div>
                    </div>
                    {selected && (
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500 text-slate-950">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Paint Color Selector */}
          <div className="space-y-2.5 border-t border-slate-800 pt-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Metallic Paint
            </div>
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
              {CAR_COLORS.map((swatch) => {
                const active = carColor.toLowerCase() === swatch.hex.toLowerCase();
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    onClick={() => onSelectColor(swatch.hex)}
                    title={swatch.name}
                    className={`flex flex-col items-center gap-1.5 rounded-xl border p-2 transition-colors cursor-pointer ${
                      active
                        ? 'border-amber-400 bg-slate-800'
                        : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                    }`}
                  >
                    <span
                      className="h-6 w-6 rounded-full border border-white/25"
                      style={{ backgroundColor: swatch.hex }}
                    />
                    <span className="text-[10px] font-medium text-slate-300 truncate max-w-full">
                      {swatch.name.split(' ')[1] ?? swatch.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl bg-amber-500 py-3 text-sm font-bold text-slate-950 hover:bg-amber-400 cursor-pointer"
          >
            Drive Selected Vehicle
          </button>
        </div>
      </motion.div>
    </div>
  );
}
