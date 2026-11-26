import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { soundEngine } from './audio/soundEngine';
import { SECRET_CRYSTALS } from './data/portfolioData';
import { WorldMapModal } from './map/WorldMapModal';
import {
  AppSettings,
  DEFAULT_SETTINGS,
  isSoftwareWebGL,
  MUSIC_TRACKS,
  TimeMode,
} from './settings/settingsTypes';
import { CarGarageModal } from './ui/CarGarageModal';
import { DestinationModal } from './ui/DestinationModal';
import { HudOverlay } from './ui/HudOverlay';
import { LoadingScreen } from './ui/LoadingScreen';
import { MobileControls } from './ui/MobileControls';
import { PauseSettingsModal } from './ui/PauseSettingsModal';
import { resetVehicleInputs, vehicleInput } from './vehicle/vehicleControls';
import { createVehicleState, resetVehicleState, VehicleState } from './vehicle/vehiclePhysics';
import { HudTelemetry, WorldCanvas } from './world/WorldCanvas';
import { DestinationId, DESTINATIONS } from './world/worldLayout';

export default function App() {
  const vehicleStateRef = useRef<VehicleState>(createVehicleState());

  const [sceneReady, setSceneReady] = useState(false);
  const [isStarted, setIsStarted] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [isGarageOpen, setIsGarageOpen] = useState(false);
  const [activeZoneId, setActiveZoneId] = useState<DestinationId | null>(null);
  const [openModalZoneId, setOpenModalZoneId] = useState<DestinationId | null>(null);

  const [collectedSecrets, setCollectedSecrets] = useState<string[]>([]);
  const [recentSecretTitle, setRecentSecretTitle] = useState<string | null>(null);
  const [cameraResetSignal, setCameraResetSignal] = useState(0);
  const [respawnSignal, setRespawnSignal] = useState(0);

  const [settings, setSettings] = useState<AppSettings>(() => ({
    ...DEFAULT_SETTINGS,
    graphicsQuality: isSoftwareWebGL ? 'balanced' : 'high',
  }));

  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [forceTouchControls, setForceTouchControls] = useState(false);

  const [telemetry, setTelemetry] = useState<HudTelemetry>({
    x: 0,
    z: 28,
    yaw: 0,
    speedKmh: 0,
    boostEnergy: 100,
    isBoosting: false,
    isOnWater: false,
    isFlying: false,
    altitude: 0,
    timeLabel: '09:07',
    phaseLabel: 'Day',
  });

  useEffect(() => {
    const checkTouch = () => {
      const coarse = window.matchMedia('(pointer: coarse)').matches;
      const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      setIsTouchDevice(coarse || (hasTouch && window.innerWidth < 1024));
    };
    checkTouch();
    window.addEventListener('resize', checkTouch);
    return () => window.removeEventListener('resize', checkTouch);
  }, []);

  const showTouchUI = isTouchDevice || forceTouchControls;

  const isAnyModalOpen =
    Boolean(openModalZoneId) || isMapOpen || isPaused || isGarageOpen;

  const handleStartExploring = useCallback(() => {
    soundEngine.init();
    soundEngine.setEnabled(settings.soundEnabled);
    soundEngine.setMusicConfig(settings.musicEnabled, settings.musicTrack, settings.musicVolume);
    soundEngine.playUiOpen();
    setIsStarted(true);
  }, [settings.musicEnabled, settings.musicTrack, settings.musicVolume, settings.soundEnabled]);

  const handleUpdateSettings = useCallback((next: Partial<AppSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...next };
      soundEngine.setEnabled(updated.soundEnabled);
      soundEngine.setMusicConfig(updated.musicEnabled, updated.musicTrack, updated.musicVolume);
      return updated;
    });
  }, []);

  const handleCycleTimeMode = useCallback(() => {
    soundEngine.playUiOpen();
    setSettings((prev) => {
      const order: TimeMode[] = ['auto', 'day', 'night'];
      const next = order[(order.indexOf(prev.timeMode) + 1) % order.length];
      return { ...prev, timeMode: next };
    });
  }, []);

  const handleCycleMusic = useCallback(() => {
    soundEngine.init();
    setSettings((prev) => {
      const ids = MUSIC_TRACKS.map((t) => t.id);
      let nextEnabled = prev.musicEnabled;
      let nextTrack = prev.musicTrack;

      if (!prev.musicEnabled) {
        nextEnabled = true;
        nextTrack = ids[0];
      } else {
        const idx = ids.indexOf(prev.musicTrack);
        if (idx === ids.length - 1) {
          nextEnabled = false;
        } else {
          nextTrack = ids[idx + 1];
        }
      }

      const updated = {
        ...prev,
        soundEnabled: nextEnabled ? true : prev.soundEnabled,
        musicEnabled: nextEnabled,
        musicTrack: nextTrack,
      };
      soundEngine.setEnabled(updated.soundEnabled);
      soundEngine.setMusicConfig(updated.musicEnabled, updated.musicTrack, updated.musicVolume);
      soundEngine.playUiOpen();
      return updated;
    });
  }, []);

  const handleToggleFlyingCar = useCallback(() => {
    soundEngine.playUiOpen();
    setSettings((prev) => ({
      ...prev,
      carModel: prev.carModel === 'flying' ? 'monster' : 'flying',
    }));
  }, []);

  const handleToggleSound = useCallback(() => {
    soundEngine.init();
    setSettings((prev) => {
      const nextSound = !prev.soundEnabled;
      soundEngine.setEnabled(nextSound);
      if (nextSound) soundEngine.playUiOpen();
      return { ...prev, soundEnabled: nextSound };
    });
  }, []);

  const handleRespawn = useCallback(() => {
    resetVehicleState(vehicleStateRef.current, 0, 28, 0);
    setCameraResetSignal((n) => n + 1);
    setRespawnSignal((n) => n + 1);
    setIsPaused(false);
    setIsMapOpen(false);
    setIsGarageOpen(false);
    setOpenModalZoneId(null);
    soundEngine.playUiClose();
  }, []);

  const handleResetCamera = useCallback(() => {
    setCameraResetSignal((n) => n + 1);
  }, []);

  const handleOpenZone = useCallback((zoneId: DestinationId) => {
    resetVehicleInputs();
    soundEngine.playUiOpen();
    setOpenModalZoneId(zoneId);
  }, []);

  const handleCloseModal = useCallback(() => {
    soundEngine.playUiClose();
    setOpenModalZoneId(null);
  }, []);

  const handleTeleportTo = useCallback((destId: DestinationId) => {
    const dest = DESTINATIONS.find((d) => d.id === destId);
    if (!dest) return;
    resetVehicleState(
      vehicleStateRef.current,
      dest.x + dest.spawnOffset[0],
      dest.z + dest.spawnOffset[1],
      dest.spawnYaw
    );
    setCameraResetSignal((n) => n + 1);
    setIsMapOpen(false);
    setIsPaused(false);
    setIsGarageOpen(false);
    soundEngine.playZoneEnter();
  }, []);

  const handleCollectSecret = useCallback((secretId: string) => {
    setCollectedSecrets((prev) => {
      if (prev.includes(secretId)) return prev;
      const secret = SECRET_CRYSTALS.find((s) => s.id === secretId);
      if (secret) {
        setRecentSecretTitle(secret.title);
        window.setTimeout(() => {
          setRecentSecretTitle((curr) => (curr === secret.title ? null : curr));
        }, 3800);
      }
      return [...prev, secretId];
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if (e.key === 'Escape') {
        if (!isStarted) return;
        e.preventDefault();
        resetVehicleInputs();
        if (openModalZoneId) {
          setOpenModalZoneId(null);
          soundEngine.playUiClose();
        } else if (isGarageOpen) {
          setIsGarageOpen(false);
          soundEngine.playUiClose();
        } else if (isMapOpen) {
          setIsMapOpen(false);
          soundEngine.playUiClose();
        } else {
          setIsPaused((prev) => {
            if (!prev) soundEngine.playUiOpen();
            else soundEngine.playUiClose();
            return !prev;
          });
        }
        return;
      }

      if (isTyping || !isStarted) return;

      const key = e.key.toLowerCase();

      if (key === 'm') {
        e.preventDefault();
        resetVehicleInputs();
        setOpenModalZoneId(null);
        setIsPaused(false);
        setIsGarageOpen(false);
        setIsMapOpen((prev) => {
          if (!prev) soundEngine.playUiOpen();
          else soundEngine.playUiClose();
          return !prev;
        });
        return;
      }

      if (key === 'v' && !openModalZoneId && !isMapOpen) {
        e.preventDefault();
        resetVehicleInputs();
        setIsPaused(false);
        setIsGarageOpen((prev) => {
          if (!prev) soundEngine.playUiOpen();
          else soundEngine.playUiClose();
          return !prev;
        });
        return;
      }

      if (key === 'n' && !isAnyModalOpen) {
        e.preventDefault();
        handleCycleTimeMode();
        return;
      }

      if (key === 'b' && !isAnyModalOpen) {
        e.preventDefault();
        handleCycleMusic();
        return;
      }

      if (key === 'e' && !isPaused && !isMapOpen && !isGarageOpen) {
        if (openModalZoneId) {
          e.preventDefault();
          handleCloseModal();
        } else if (activeZoneId) {
          e.preventDefault();
          handleOpenZone(activeZoneId);
        }
        return;
      }

      if (key === 'r' && !isAnyModalOpen) {
        e.preventDefault();
        handleRespawn();
        return;
      }

      if (key === 'c' && !isAnyModalOpen) {
        e.preventDefault();
        handleResetCamera();
        return;
      }

      if (isAnyModalOpen) return;

      if (key === 'w' || e.key === 'ArrowUp') {
        vehicleInput.forward = true;
      } else if (key === 's' || e.key === 'ArrowDown') {
        vehicleInput.backward = true;
      } else if (key === 'a' || e.key === 'ArrowLeft') {
        vehicleInput.left = true;
      } else if (key === 'd' || e.key === 'ArrowRight') {
        vehicleInput.right = true;
      } else if (key === 'q') {
        vehicleInput.flyUp = true;
      } else if (key === 'f') {
        vehicleInput.flyDown = true;
      } else if (e.code === 'Space') {
        e.preventDefault();
        vehicleInput.brake = true;
      } else if (e.key === 'Shift') {
        vehicleInput.boost = true;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === 'w' || e.key === 'ArrowUp') {
        vehicleInput.forward = false;
      } else if (key === 's' || e.key === 'ArrowDown') {
        vehicleInput.backward = false;
      } else if (key === 'a' || e.key === 'ArrowLeft') {
        vehicleInput.left = false;
      } else if (key === 'd' || e.key === 'ArrowRight') {
        vehicleInput.right = false;
      } else if (key === 'q') {
        vehicleInput.flyUp = false;
      } else if (key === 'f') {
        vehicleInput.flyDown = false;
      } else if (e.code === 'Space') {
        vehicleInput.brake = false;
      } else if (e.key === 'Shift') {
        vehicleInput.boost = false;
      }
    };

    const onBlur = () => {
      resetVehicleInputs();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [
    activeZoneId,
    handleCloseModal,
    handleCycleMusic,
    handleCycleTimeMode,
    handleOpenZone,
    handleResetCamera,
    handleRespawn,
    isAnyModalOpen,
    isGarageOpen,
    isMapOpen,
    isPaused,
    isStarted,
    openModalZoneId,
  ]);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#09111d]">
      <WorldCanvas
        vehicleStateRef={vehicleStateRef}
        settings={settings}
        isPaused={isPaused}
        isStarted={isStarted}
        isModalOpen={isAnyModalOpen}
        activeZoneId={activeZoneId}
        onActiveZoneChange={setActiveZoneId}
        collectedSecrets={collectedSecrets}
        onCollectSecret={handleCollectSecret}
        onTelemetryUpdate={setTelemetry}
        onSelectZoneDirect={handleOpenZone}
        cameraResetSignal={cameraResetSignal}
        respawnSignal={respawnSignal}
        onSceneReady={() => setSceneReady(true)}
      />

      {isStarted && !isAnyModalOpen && (
        <>
          <HudOverlay
            telemetry={telemetry}
            activeZoneId={activeZoneId}
            collectedSecrets={collectedSecrets}
            recentSecretTitle={recentSecretTitle}
            settings={settings}
            isTouchDevice={showTouchUI}
            onOpenZone={handleOpenZone}
            onOpenMap={() => {
              resetVehicleInputs();
              soundEngine.playUiOpen();
              setIsMapOpen(true);
            }}
            onOpenGarage={() => {
              resetVehicleInputs();
              soundEngine.playUiOpen();
              setIsGarageOpen(true);
            }}
            onToggleFlyingCar={handleToggleFlyingCar}
            onCycleMusic={handleCycleMusic}
            onCycleTimeMode={handleCycleTimeMode}
            onRespawn={handleRespawn}
            onResetCamera={handleResetCamera}
            onToggleSound={handleToggleSound}
            onOpenSettings={() => {
              resetVehicleInputs();
              soundEngine.playUiOpen();
              setIsPaused(true);
            }}
          />

          {showTouchUI && (
            <MobileControls
              activeZoneId={activeZoneId}
              isFlyingCar={settings.carModel === 'flying'}
              onInteract={() => {
                if (activeZoneId) handleOpenZone(activeZoneId);
              }}
            />
          )}
        </>
      )}

      {openModalZoneId && (
        <DestinationModal
          zoneId={openModalZoneId}
          onClose={handleCloseModal}
          onSwitchZone={(nextId) => {
            setOpenModalZoneId(nextId);
            soundEngine.playUiOpen();
          }}
        />
      )}

      {isGarageOpen && (
        <CarGarageModal
          carModel={settings.carModel}
          carColor={settings.carColor}
          onSelectModel={(carModel) => handleUpdateSettings({ carModel })}
          onSelectColor={(carColor) => handleUpdateSettings({ carColor })}
          onClose={() => {
            soundEngine.playUiClose();
            setIsGarageOpen(false);
          }}
        />
      )}

      {isMapOpen && (
        <WorldMapModal
          telemetry={telemetry}
          collectedSecrets={collectedSecrets}
          onClose={() => {
            soundEngine.playUiClose();
            setIsMapOpen(false);
          }}
          onTeleportTo={handleTeleportTo}
        />
      )}

      {isPaused && (
        <PauseSettingsModal
          settings={settings}
          showTouchControls={forceTouchControls}
          onToggleTouchControls={() => setForceTouchControls((v) => !v)}
          onUpdateSettings={handleUpdateSettings}
          onResume={() => {
            soundEngine.playUiClose();
            setIsPaused(false);
          }}
          onRespawn={handleRespawn}
          onOpenMap={() => {
            setIsPaused(false);
            setIsMapOpen(true);
          }}
          onOpenGarage={() => {
            setIsPaused(false);
            setIsGarageOpen(true);
          }}
        />
      )}

      <AnimatePresence>
        {!isStarted && (
          <LoadingScreen sceneReady={sceneReady} onStart={handleStartExploring} />
        )}
      </AnimatePresence>
    </main>
  );
}
