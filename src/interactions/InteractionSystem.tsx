import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SECRET_CRYSTALS } from '../data/portfolioData';
import { soundEngine } from '../audio/soundEngine';
import { DestinationId, DESTINATIONS, getGroundHeight } from '../world/worldLayout';
import { VehicleState } from '../vehicle/vehiclePhysics';

interface InteractionSystemProps {
  vehicleStateRef: React.RefObject<VehicleState>;
  activeZoneId: DestinationId | null;
  onActiveZoneChange: (zoneId: DestinationId | null) => void;
  collectedSecrets: string[];
  onCollectSecret: (secretId: string) => void;
}

export function InteractionSystem({
  vehicleStateRef,
  activeZoneId,
  onActiveZoneChange,
  collectedSecrets,
  onCollectSecret,
}: InteractionSystemProps) {
  const zoneRingRefs = useRef<(THREE.Mesh | null)[]>([]);
  const crystalRefs = useRef<(THREE.Mesh | null)[]>([]);
  const lastZoneRef = useRef<DestinationId | null>(activeZoneId);

  useFrame(({ clock }) => {
    const car = vehicleStateRef.current;
    if (!car) return;

    const t = clock.elapsedTime;

    // 1. Animate ground zone rings & detect vehicle proximity
    let detectedZone: DestinationId | null = null;
    for (let i = 0; i < DESTINATIONS.length; i++) {
      const dest = DESTINATIONS[i];
      const dist = Math.hypot(car.x - dest.x, car.z - dest.z);
      if (dist <= dest.radius && car.altitude < 14) {
        detectedZone = dest.id;
      }

      const ring = zoneRingRefs.current[i];
      if (ring) {
        const isCurrent = detectedZone === dest.id;
        const scalePulse = isCurrent ? 1 + Math.sin(t * 5) * 0.04 : 1;
        ring.scale.set(scalePulse, scalePulse, 1);
      }
    }

    if (detectedZone !== lastZoneRef.current) {
      lastZoneRef.current = detectedZone;
      onActiveZoneChange(detectedZone);
      if (detectedZone !== null) {
        soundEngine.playZoneEnter();
      }
    }

    // 2. Animate collectible code crystals & check pickup
    for (let i = 0; i < SECRET_CRYSTALS.length; i++) {
      const crystal = SECRET_CRYSTALS[i];
      const isCollected = collectedSecrets.includes(crystal.id);
      const mesh = crystalRefs.current[i];
      if (mesh) {
        mesh.visible = !isCollected;
        if (!isCollected) {
          const baseY = getGroundHeight(crystal.x, crystal.z) + 1.45;
          mesh.position.y = baseY + Math.sin(t * 2.6 + i) * 0.25;
          mesh.rotation.y = t * 1.8;

          const dist = Math.hypot(car.x - crystal.x, (car.y + 0.8) - baseY, car.z - crystal.z);
          if (dist < 3.4) {
            soundEngine.playCrystalCollect();
            onCollectSecret(crystal.id);
          }
        }
      }
    }
  });

  return (
    <group>
      {/* Glowing Destination Interaction Rings & Floating Beacons */}
      {DESTINATIONS.map((dest, idx) => {
        const isActive = activeZoneId === dest.id;
        return (
          <group key={dest.id} position={[dest.x, 0.09, dest.z]}>
            <mesh
              ref={(el) => {
                zoneRingRefs.current[idx] = el;
              }}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <ringGeometry args={[dest.radius - 0.55, dest.radius, 48]} />
              <meshBasicMaterial
                color={dest.color}
                transparent
                opacity={isActive ? 0.92 : 0.45}
                side={THREE.DoubleSide}
              />
            </mesh>
            {/* Subtle vertical light pillar */}
            <mesh position={[0, 4.2, 0]}>
              <cylinderGeometry args={[0.12, 0.42, 8.4, 12, 1, true]} />
              <meshBasicMaterial
                color={dest.color}
                transparent
                opacity={isActive ? 0.24 : 0.08}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          </group>
        );
      })}

      {/* Collectible Hidden Secret Crystals */}
      {SECRET_CRYSTALS.map((crystal, idx) => (
        <mesh
          key={crystal.id}
          ref={(el) => {
            crystalRefs.current[idx] = el;
          }}
          position={[crystal.x, getGroundHeight(crystal.x, crystal.z) + 1.45, crystal.z]}
          castShadow
        >
          <octahedronGeometry args={[0.72, 0]} />
          <meshStandardMaterial
            color="#fbbf24"
            emissive="#f59e0b"
            emissiveIntensity={1.15}
            metalness={0.75}
            roughness={0.15}
          />
        </mesh>
      ))}
    </group>
  );
}
