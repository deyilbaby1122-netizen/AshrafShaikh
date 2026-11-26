import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { soundEngine } from '../audio/soundEngine';
import { Destinations } from '../buildings/Destinations';
import { FollowCamera } from '../camera/FollowCamera';
import { BreakableText } from '../environment/BreakableText';
import { WorldProps } from '../environment/WorldProps';
import { InteractionSystem } from '../interactions/InteractionSystem';
import { RoadNetwork } from '../roads/RoadNetwork';
import { AppSettings, CarModelId, isSoftwareWebGL, TimeMode } from '../settings/settingsTypes';
import { TerrainAndWater } from '../terrain/TerrainAndWater';
import { PlayerVehicle } from '../vehicle/PlayerVehicle';
import { stepVehiclePhysics, VehicleState } from '../vehicle/vehiclePhysics';
import { DestinationId, DESTINATIONS } from './worldLayout';

export interface HudTelemetry {
  x: number;
  z: number;
  yaw: number;
  speedKmh: number;
  boostEnergy: number;
  isBoosting: boolean;
  isOnWater: boolean;
  isFlying: boolean;
  altitude: number;
  timeLabel: string;
  phaseLabel: 'Day' | 'Sunset' | 'Night' | 'Dawn';
}

interface WorldCanvasProps {
  vehicleStateRef: React.RefObject<VehicleState>;
  settings: AppSettings;
  isPaused: boolean;
  isStarted: boolean;
  isModalOpen: boolean;
  activeZoneId: DestinationId | null;
  onActiveZoneChange: (zoneId: DestinationId | null) => void;
  collectedSecrets: string[];
  onCollectSecret: (secretId: string) => void;
  onTelemetryUpdate: (telemetry: HudTelemetry) => void;
  onSelectZoneDirect: (zoneId: DestinationId) => void;
  cameraResetSignal: number;
  respawnSignal: number;
  onSceneReady: () => void;
}

const _skyDay = new THREE.Color('#fbd2a8');
const _skySunset = new THREE.Color('#df6357');
const _skyNight = new THREE.Color('#080e21');
const _skyColor = new THREE.Color();

const _fogDay = new THREE.Color('#f7c28e');
const _fogSunset = new THREE.Color('#eb836a');
const _fogNight = new THREE.Color('#0b142c');
const _fogColor = new THREE.Color();

const _sunKeyColor = new THREE.Color('#fffbeb');
const _sunsetKeyColor = new THREE.Color('#fb923c');
const _moonKeyColor = new THREE.Color('#93c5fd');

const _hemiSkyDay = new THREE.Color('#ffe8cc');
const _hemiSkySunset = new THREE.Color('#fda4af');
const _hemiSkyNight = new THREE.Color('#1e3a8a');

const _hemiGroundDay = new THREE.Color('#b54d2b');
const _hemiGroundNight = new THREE.Color('#090f1d');

function formatClockAndPhase(dayProgress: number): {
  timeLabel: string;
  phaseLabel: 'Day' | 'Sunset' | 'Night' | 'Dawn';
} {
  const totalMinutes = Math.floor(((dayProgress % 1) + 1) % 1 * 24 * 60);
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  const hh = String(hours).padStart(2, '0');
  const mm = String(mins).padStart(2, '0');

  let phaseLabel: 'Day' | 'Sunset' | 'Night' | 'Dawn' = 'Day';
  if (hours >= 5 && hours < 7) phaseLabel = 'Dawn';
  else if (hours >= 7 && hours < 17) phaseLabel = 'Day';
  else if (hours >= 17 && hours < 20) phaseLabel = 'Sunset';
  else phaseLabel = 'Night';

  return { timeLabel: `${hh}:${mm}`, phaseLabel };
}

function AtmosphereAndLighting({
  vehicleStateRef,
  enableShadows,
  timeMode,
  dayProgressRef,
  nightFactorRef,
  isPaused,
  isStarted,
}: {
  vehicleStateRef: React.RefObject<VehicleState>;
  enableShadows: boolean;
  timeMode: TimeMode;
  dayProgressRef: React.RefObject<number>;
  nightFactorRef: React.RefObject<number>;
  isPaused: boolean;
  isStarted: boolean;
}) {
  const { gl, scene, camera } = useThree();
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const fillLightRef = useRef<THREE.DirectionalLight>(null);
  const sunDiscRef = useRef<THREE.Mesh>(null);
  const moonDiscRef = useRef<THREE.Mesh>(null);
  const starsGroupRef = useRef<THREE.Group>(null);
  const keyTarget = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    const pmremGenerator = new THREE.PMREMGenerator(gl);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.add(keyTarget);
    if (!isSoftwareWebGL) {
      gl.compile(scene, camera);
    }
    return () => {
      scene.remove(keyTarget);
      envTex.dispose();
      pmremGenerator.dispose();
    };
  }, [gl, scene, camera, keyTarget]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.033);

    // Advance real-life day/night clock
    if (timeMode === 'auto') {
      if (isStarted && !isPaused) {
        dayProgressRef.current = (dayProgressRef.current + dt / 90) % 1;
      }
    } else if (timeMode === 'day') {
      const target = 0.48;
      let diff = target - dayProgressRef.current;
      if (diff > 0.5) diff -= 1;
      if (diff < -0.5) diff += 1;
      dayProgressRef.current = (dayProgressRef.current + diff * Math.min(1, dt * 3.2) + 1) % 1;
    } else {
      const target = 0.02;
      let diff = target - dayProgressRef.current;
      if (diff > 0.5) diff -= 1;
      if (diff < -0.5) diff += 1;
      dayProgressRef.current = (dayProgressRef.current + diff * Math.min(1, dt * 3.2) + 1) % 1;
    }

    const p = dayProgressRef.current;
    const sunAngle = (p - 0.25) * Math.PI * 2;
    const sunElev = Math.sin(sunAngle); // +1 noon, 0 horizon, -1 midnight
    const sunHoriz = Math.cos(sunAngle);

    const nightFactor = THREE.MathUtils.clamp((-sunElev + 0.15) / 0.36, 0, 1);
    const sunsetFactor = Math.exp(-Math.pow(sunElev / 0.22, 2));
    nightFactorRef.current = nightFactor;

    // Sky & Fog smooth interpolation
    _skyColor.copy(_skyDay).lerp(_skySunset, sunsetFactor * 0.85).lerp(_skyNight, nightFactor);
    _fogColor.copy(_fogDay).lerp(_fogSunset, sunsetFactor * 0.82).lerp(_fogNight, nightFactor);

    if (scene.background instanceof THREE.Color) {
      scene.background.copy(_skyColor);
    }
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.copy(_fogColor);
    }

    // Update Celestial Sun & Moon positions
    const car = vehicleStateRef.current;
    const cx = car ? car.x : 0;
    const cz = car ? car.z : 0;

    if (sunDiscRef.current) {
      sunDiscRef.current.position.set(
        cx + sunHoriz * 195,
        sunElev * 165,
        cz - 95
      );
      sunDiscRef.current.visible = sunElev > -0.15;
    }
    if (moonDiscRef.current) {
      moonDiscRef.current.position.set(
        cx - sunHoriz * 185,
        -sunElev * 155,
        cz - 105
      );
      moonDiscRef.current.visible = sunElev < 0.18;
    }
    if (starsGroupRef.current) {
      starsGroupRef.current.visible = nightFactor > 0.15;
      starsGroupRef.current.position.set(cx, 0, cz);
    }

    // Directional Sun/Moon key light
    if (keyLightRef.current) {
      const activeIsMoon = sunElev < -0.04;
      const lx = activeIsMoon ? -sunHoriz * 55 : sunHoriz * 55;
      const ly = Math.max(18, Math.abs(sunElev) * 65);
      keyLightRef.current.position.set(cx + lx, (car?.y ?? 0) + ly, cz + 32);
      keyTarget.position.set(cx, car?.y ?? 0, cz);
      keyTarget.updateMatrixWorld();

      if (activeIsMoon) {
        keyLightRef.current.color.copy(_moonKeyColor);
        keyLightRef.current.intensity = THREE.MathUtils.lerp(0.35, 0.72, nightFactor);
      } else {
        keyLightRef.current.color.copy(_sunKeyColor).lerp(_sunsetKeyColor, sunsetFactor * 0.85);
        keyLightRef.current.intensity = THREE.MathUtils.lerp(1.75, 0.7, sunsetFactor * 0.75);
      }
    }

    if (hemiLightRef.current) {
      hemiLightRef.current.color
        .copy(_hemiSkyDay)
        .lerp(_hemiSkySunset, sunsetFactor * 0.65)
        .lerp(_hemiSkyNight, nightFactor);
      hemiLightRef.current.groundColor.copy(_hemiGroundDay).lerp(_hemiGroundNight, nightFactor);
      hemiLightRef.current.intensity = THREE.MathUtils.lerp(0.75, 0.44, nightFactor);
    }

    if (fillLightRef.current) {
      fillLightRef.current.intensity = THREE.MathUtils.lerp(0.45, 0.25, nightFactor);
    }
  });

  return (
    <>
      <hemisphereLight ref={hemiLightRef} args={['#bae6fd', '#365314', 0.75]} />
      <directionalLight
        ref={keyLightRef}
        target={keyTarget}
        color="#fffbeb"
        intensity={1.75}
        castShadow={enableShadows}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={10}
        shadow-camera-far={160}
        shadow-camera-left={-44}
        shadow-camera-right={44}
        shadow-camera-top={44}
        shadow-camera-bottom={-44}
        shadow-bias={-0.0005}
        shadow-normalBias={0.025}
      />
      <directionalLight ref={fillLightRef} position={[-45, 28, -35]} color="#93c5fd" intensity={0.45} />

      {/* Celestial Sun Disc */}
      <mesh ref={sunDiscRef}>
        <sphereGeometry args={[9, 20, 20]} />
        <meshBasicMaterial color="#fef08a" fog={false} />
      </mesh>

      {/* Celestial Moon Disc */}
      <mesh ref={moonDiscRef} visible={false}>
        <sphereGeometry args={[7, 20, 20]} />
        <meshBasicMaterial color="#e0f2fe" fog={false} />
      </mesh>

      {/* Starfield that appears automatically at dusk & night */}
      <group ref={starsGroupRef} visible={false}>
        <Stars radius={210} depth={55} count={1800} factor={3.6} saturation={0.2} fade />
      </group>
    </>
  );
}

function FloatingDestinationLabels({
  vehicleStateRef,
  activeZoneId,
  isStarted,
  isModalOpen,
  onSelectZoneDirect,
}: {
  vehicleStateRef: React.RefObject<VehicleState>;
  activeZoneId: DestinationId | null;
  isStarted: boolean;
  isModalOpen: boolean;
  onSelectZoneDirect: (zoneId: DestinationId) => void;
}) {
  const [nearbyIds, setNearbyIds] = useState<DestinationId[]>([]);
  const timerRef = useRef(0);

  useFrame((_, delta) => {
    timerRef.current += delta;
    if (timerRef.current < 0.25) return;
    timerRef.current = 0;

    const car = vehicleStateRef.current;
    if (!car) return;

    const visible: DestinationId[] = [];
    for (const dest of DESTINATIONS) {
      const dist = Math.hypot(car.x - dest.x, car.z - dest.z);
      if (dist < 32) {
        visible.push(dest.id);
      }
    }
    setNearbyIds((prev) => {
      if (prev.length === visible.length && prev.every((id, i) => id === visible[i])) {
        return prev;
      }
      return visible;
    });
  });

  if (!isStarted || isModalOpen) return null;

  return (
    <>
      {DESTINATIONS.filter((d) => nearbyIds.includes(d.id)).map((dest) => {
        const isCurrent = activeZoneId === dest.id;
        return (
          <Html
            key={dest.id}
            position={[dest.x, 7.2, dest.z]}
            center
            distanceFactor={26}
            zIndexRange={[10, 0]}
          >
            <button
              type="button"
              onClick={() => onSelectZoneDirect(dest.id)}
              className="pointer-events-auto group flex flex-col items-center gap-0.5 rounded-xl border border-white/20 bg-slate-950/90 px-3.5 py-2 text-center shadow-xl transition-transform hover:scale-105 cursor-pointer"
            >
              <span
                className="text-[10px] font-semibold uppercase tracking-wider"
                style={{ color: dest.color }}
              >
                {dest.areaTag}
              </span>
              <span className="text-sm font-bold text-white whitespace-nowrap">{dest.name}</span>
              {isCurrent && (
                <span className="mt-0.5 text-[11px] font-medium text-amber-300 whitespace-nowrap">
                  Press E to explore
                </span>
              )}
            </button>
          </Html>
        );
      })}
    </>
  );
}

function SimulationLoop({
  vehicleStateRef,
  dayProgressRef,
  carModel,
  isPaused,
  isStarted,
  isModalOpen,
  onTelemetryUpdate,
  onSceneReady,
}: {
  vehicleStateRef: React.RefObject<VehicleState>;
  dayProgressRef: React.RefObject<number>;
  carModel: CarModelId;
  isPaused: boolean;
  isStarted: boolean;
  isModalOpen: boolean;
  onTelemetryUpdate: (telemetry: HudTelemetry) => void;
  onSceneReady: () => void;
}) {
  const hudTimerRef = useRef(0);
  const readyNotifiedRef = useRef(false);

  useFrame(({ clock }, delta) => {
    if (!readyNotifiedRef.current) {
      readyNotifiedRef.current = true;
      onSceneReady();
    }

    const car = vehicleStateRef.current;
    if (!car) return;

    const simulationActive = isStarted && !isPaused && !isModalOpen;
    if (simulationActive) {
      stepVehiclePhysics(car, delta, clock.elapsedTime, carModel);
      soundEngine.updateEngine(
        Math.abs(car.speed) / 29,
        car.isBoosting,
        false,
        carModel === 'flying'
      );
    } else {
      soundEngine.updateEngine(0, false, true, carModel === 'flying');
    }

    hudTimerRef.current += delta;
    if (hudTimerRef.current >= 0.08) {
      hudTimerRef.current = 0;
      const { timeLabel, phaseLabel } = formatClockAndPhase(dayProgressRef.current);
      onTelemetryUpdate({
        x: car.x,
        z: car.z,
        yaw: car.yaw,
        speedKmh: Math.round(Math.abs(car.speed) * 3.4),
        boostEnergy: Math.round(car.boostEnergy),
        isBoosting: car.isBoosting,
        isOnWater: car.isOnWater,
        isFlying: car.isFlying,
        altitude: Math.round(car.altitude),
        timeLabel,
        phaseLabel,
      });
    }
  });

  return null;
}

export function WorldCanvas(props: WorldCanvasProps) {
  const [contextLost, setContextLost] = useState(false);
  const dayProgressRef = useRef(0.38); // Start in crisp morning ~09:07 moving naturally toward noon, sunset, and night
  const nightFactorRef = useRef(0);

  const dpr: [number, number] = isSoftwareWebGL
    ? [1, 1]
    : props.settings.graphicsQuality === 'high'
      ? [1, 2]
      : props.settings.graphicsQuality === 'balanced'
        ? [1, 1.5]
        : [0.85, 1];

  const enableShadows = !isSoftwareWebGL && props.settings.graphicsQuality !== 'low';
  const fogFar = props.settings.graphicsQuality === 'low' ? 175 : 245;

  if (contextLost) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-slate-950 p-6 text-center">
        <h2 className="font-display text-2xl font-bold text-white">3D Viewport Paused</h2>
        <p className="mt-2 max-w-md text-sm text-slate-400">
          Graphics context was temporarily interrupted. Reload or resume to continue exploring Ashraf&apos;s 3D world.
        </p>
        <button
          type="button"
          onClick={() => setContextLost(false)}
          className="mt-5 rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400"
        >
          Restore 3D World
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 h-full w-full bg-[#09111d]">
      <Canvas
        shadows={enableShadows}
        dpr={dpr}
        camera={{ position: [0, 8, 40], fov: 50, near: 0.3, far: 480 }}
        gl={{
          antialias: !isSoftwareWebGL && props.settings.graphicsQuality !== 'low',
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.shadowMap.type = THREE.PCFSoftShadowMap;
          const canvas = gl.domElement;
          canvas.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setContextLost(true);
          });
          canvas.addEventListener('webglcontextrestored', () => {
            setContextLost(false);
          });
        }}
      >
        <color attach="background" args={['#fbd2a8']} />
        <fog attach="fog" args={['#f7c28e', 75, fogFar]} />

        <AtmosphereAndLighting
          vehicleStateRef={props.vehicleStateRef}
          enableShadows={enableShadows}
          timeMode={props.settings.timeMode}
          dayProgressRef={dayProgressRef}
          nightFactorRef={nightFactorRef}
          isPaused={props.isPaused}
          isStarted={props.isStarted}
        />

        <TerrainAndWater quality={props.settings.graphicsQuality} nightFactorRef={nightFactorRef} />
        <RoadNetwork />
        <WorldProps
          vehicleStateRef={props.vehicleStateRef}
          quality={props.settings.graphicsQuality}
          nightFactorRef={nightFactorRef}
        />
        <BreakableText
          vehicleStateRef={props.vehicleStateRef}
          resetSignal={props.respawnSignal}
        />
        <Suspense fallback={null}>
          <Destinations nightFactorRef={nightFactorRef} />
        </Suspense>

        <PlayerVehicle
          vehicleStateRef={props.vehicleStateRef}
          carModel={props.settings.carModel}
          carColor={props.settings.carColor}
          nightFactorRef={nightFactorRef}
        />

        <InteractionSystem
          vehicleStateRef={props.vehicleStateRef}
          activeZoneId={props.activeZoneId}
          onActiveZoneChange={props.onActiveZoneChange}
          collectedSecrets={props.collectedSecrets}
          onCollectSecret={props.onCollectSecret}
        />

        <FloatingDestinationLabels
          vehicleStateRef={props.vehicleStateRef}
          activeZoneId={props.activeZoneId}
          isStarted={props.isStarted}
          isModalOpen={props.isModalOpen}
          onSelectZoneDirect={props.onSelectZoneDirect}
        />

        <FollowCamera
          vehicleStateRef={props.vehicleStateRef}
          targetDistance={props.settings.cameraDistance}
          resetSignal={props.cameraResetSignal}
          isModalOpen={props.isModalOpen || !props.isStarted || props.isPaused}
        />

        <SimulationLoop
          vehicleStateRef={props.vehicleStateRef}
          dayProgressRef={dayProgressRef}
          carModel={props.settings.carModel}
          isPaused={props.isPaused}
          isStarted={props.isStarted}
          isModalOpen={props.isModalOpen}
          onTelemetryUpdate={props.onTelemetryUpdate}
          onSceneReady={props.onSceneReady}
        />
      </Canvas>
    </div>
  );
}
