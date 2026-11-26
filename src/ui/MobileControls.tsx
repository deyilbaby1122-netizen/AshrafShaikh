import { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, ChevronUp, Compass, Flame } from 'lucide-react';
import { vehicleInput } from '../vehicle/vehicleControls';
import { DestinationId, DESTINATIONS } from '../world/worldLayout';

interface MobileControlsProps {
  activeZoneId: DestinationId | null;
  isFlyingCar: boolean;
  onInteract: () => void;
}

export function MobileControls({ activeZoneId, isFlyingCar, onInteract }: MobileControlsProps) {
  const padRef = useRef<HTMLDivElement>(null);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const activePointerRef = useRef<number | null>(null);

  const activeZone = activeZoneId ? DESTINATIONS.find((d) => d.id === activeZoneId) : null;

  const updateJoystick = (clientX: number, clientY: number) => {
    const pad = padRef.current;
    if (!pad) return;
    const rect = pad.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;

    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }

    setKnobOffset({ x: dx, y: dy });
    vehicleInput.joyX = dx / maxR;
    vehicleInput.joyY = dy / maxR;
  };

  const resetJoystick = () => {
    activePointerRef.current = null;
    setKnobOffset({ x: 0, y: 0 });
    vehicleInput.joyX = 0;
    vehicleInput.joyY = 0;
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex items-end justify-between p-4 sm:p-6">
      {/* Left: Virtual Steering Joystick */}
      <div
        ref={padRef}
        onPointerDown={(e) => {
          e.stopPropagation();
          e.currentTarget.setPointerCapture(e.pointerId);
          activePointerRef.current = e.pointerId;
          updateJoystick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (activePointerRef.current === e.pointerId) {
            updateJoystick(e.clientX, e.clientY);
          }
        }}
        onPointerUp={(e) => {
          if (activePointerRef.current === e.pointerId) {
            resetJoystick();
          }
        }}
        onPointerCancel={resetJoystick}
        className="pointer-events-auto relative flex h-32 w-32 items-center justify-center rounded-full border-2 border-slate-500/50 bg-slate-950/70 touch-none select-none"
      >
        <div className="h-16 w-16 rounded-full border border-slate-600/40" />
        <div
          className="absolute h-12 w-12 rounded-full border border-amber-300/60 bg-amber-500 shadow-lg"
          style={{
            transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
          }}
        />
      </div>

      {/* Right: Interact + Flight Altitude (when Sky Cruiser) + Boost + Brake + Gas */}
      <div className="pointer-events-auto flex flex-col items-end gap-2.5">
        {activeZone && (
          <button
            type="button"
            onClick={onInteract}
            className="flex min-h-[44px] items-center gap-2 rounded-xl border border-amber-400/70 bg-amber-500 px-4 py-2.5 text-sm font-bold text-slate-950 shadow-lg active:scale-95"
          >
            <Compass className="h-4 w-4" />
            Explore {activeZone.shortLabel}
          </button>
        )}

        {isFlyingCar && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                vehicleInput.touchFlyDown = true;
              }}
              onPointerUp={() => {
                vehicleInput.touchFlyDown = false;
              }}
              onPointerLeave={() => {
                vehicleInput.touchFlyDown = false;
              }}
              onPointerCancel={() => {
                vehicleInput.touchFlyDown = false;
              }}
              className="flex h-12 w-14 flex-col items-center justify-center rounded-xl border border-cyan-400/50 bg-slate-900/90 text-cyan-300 shadow-lg active:scale-95 touch-none"
              aria-label="Fly Down"
            >
              <ChevronDown className="h-4 w-4" />
              <span className="text-[9px] font-semibold">Down</span>
            </button>
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                vehicleInput.touchFlyUp = true;
              }}
              onPointerUp={() => {
                vehicleInput.touchFlyUp = false;
              }}
              onPointerLeave={() => {
                vehicleInput.touchFlyUp = false;
              }}
              onPointerCancel={() => {
                vehicleInput.touchFlyUp = false;
              }}
              className="flex h-12 w-14 flex-col items-center justify-center rounded-xl border border-cyan-400/60 bg-cyan-600/85 text-white shadow-lg active:scale-95 touch-none"
              aria-label="Fly Up"
            >
              <ChevronUp className="h-4 w-4" />
              <span className="text-[9px] font-semibold">Fly Up</span>
            </button>
          </div>
        )}

        <div className="flex items-end gap-2.5">
          {/* Boost */}
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              vehicleInput.touchBoost = true;
              vehicleInput.touchAccelerate = true;
            }}
            onPointerUp={() => {
              vehicleInput.touchBoost = false;
              vehicleInput.touchAccelerate = false;
            }}
            onPointerLeave={() => {
              vehicleInput.touchBoost = false;
              vehicleInput.touchAccelerate = false;
            }}
            onPointerCancel={() => {
              vehicleInput.touchBoost = false;
              vehicleInput.touchAccelerate = false;
            }}
            className="flex h-14 w-14 flex-col items-center justify-center rounded-xl border border-sky-400/50 bg-sky-600/85 text-white shadow-lg active:scale-95 touch-none"
            aria-label="Boost"
          >
            <Flame className="h-5 w-5" />
            <span className="text-[10px] font-semibold">Boost</span>
          </button>

          {/* Brake / Reverse */}
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              vehicleInput.touchBrake = true;
            }}
            onPointerUp={() => {
              vehicleInput.touchBrake = false;
            }}
            onPointerLeave={() => {
              vehicleInput.touchBrake = false;
            }}
            onPointerCancel={() => {
              vehicleInput.touchBrake = false;
            }}
            className="flex h-14 w-14 flex-col items-center justify-center rounded-xl border border-rose-400/50 bg-rose-600/85 text-white shadow-lg active:scale-95 touch-none"
            aria-label="Brake"
          >
            <ArrowDown className="h-5 w-5" />
            <span className="text-[10px] font-semibold">Brake</span>
          </button>

          {/* Accelerate */}
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              vehicleInput.touchAccelerate = true;
            }}
            onPointerUp={() => {
              vehicleInput.touchAccelerate = false;
            }}
            onPointerLeave={() => {
              vehicleInput.touchAccelerate = false;
            }}
            onPointerCancel={() => {
              vehicleInput.touchAccelerate = false;
            }}
            className="flex h-16 w-16 flex-col items-center justify-center rounded-xl border border-emerald-400/60 bg-emerald-600/90 text-white shadow-lg active:scale-95 touch-none"
            aria-label="Accelerate"
          >
            <ArrowUp className="h-6 w-6" />
            <span className="text-[10px] font-semibold">{isFlyingCar ? 'Fly' : 'Drive'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
