import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { soundEngine } from '../audio/soundEngine';
import { VehicleState } from '../vehicle/vehiclePhysics';
import { getGroundHeight } from '../world/worldLayout';

interface BreakableTextProps {
  vehicleStateRef: React.RefObject<VehicleState>;
  resetSignal: number;
}

interface LetterSpec {
  char: string;
  homeX: number;
  homeZ: number;
  color: string;
}

interface LetterPhysics {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  vrx: number;
  vry: number;
  vrz: number;
  broken: boolean;
}

const CENTER_Y = 0.78;

function createLetterGeometry(char: string): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();

  switch (char) {
    case 'A': {
      s.moveTo(-0.56, 0);
      s.lineTo(-0.18, 1.56);
      s.lineTo(0.18, 1.56);
      s.lineTo(0.56, 0);
      s.lineTo(0.28, 0);
      s.lineTo(0.2, 0.36);
      s.lineTo(-0.2, 0.36);
      s.lineTo(-0.28, 0);
      s.closePath();

      const hole = new THREE.Path();
      hole.moveTo(-0.13, 0.62);
      hole.lineTo(0.13, 0.62);
      hole.lineTo(0, 1.2);
      hole.closePath();
      s.holes.push(hole);
      break;
    }
    case 'S': {
      s.moveTo(-0.46, 0.08);
      s.lineTo(-0.34, 0.36);
      s.lineTo(0.18, 0.36);
      s.lineTo(0.18, 0.64);
      s.lineTo(-0.44, 0.64);
      s.lineTo(-0.44, 1.52);
      s.lineTo(0.46, 1.52);
      s.lineTo(0.36, 1.24);
      s.lineTo(-0.14, 1.24);
      s.lineTo(-0.14, 0.94);
      s.lineTo(0.46, 0.94);
      s.lineTo(0.46, 0.08);
      s.closePath();
      break;
    }
    case 'H': {
      s.moveTo(-0.48, 0);
      s.lineTo(-0.48, 1.56);
      s.lineTo(-0.18, 1.56);
      s.lineTo(-0.18, 0.92);
      s.lineTo(0.18, 0.92);
      s.lineTo(0.18, 1.56);
      s.lineTo(0.48, 1.56);
      s.lineTo(0.48, 0);
      s.lineTo(0.18, 0);
      s.lineTo(0.18, 0.64);
      s.lineTo(-0.18, 0.64);
      s.lineTo(-0.18, 0);
      s.closePath();
      break;
    }
    case 'R': {
      s.moveTo(-0.48, 0);
      s.lineTo(-0.48, 1.56);
      s.lineTo(0.28, 1.56);
      s.lineTo(0.48, 1.34);
      s.lineTo(0.48, 0.88);
      s.lineTo(0.24, 0.72);
      s.lineTo(0.5, 0);
      s.lineTo(0.18, 0);
      s.lineTo(-0.06, 0.68);
      s.lineTo(-0.18, 0.68);
      s.lineTo(-0.18, 0);
      s.closePath();

      const hole = new THREE.Path();
      hole.moveTo(-0.18, 0.94);
      hole.lineTo(0.18, 0.94);
      hole.lineTo(0.18, 1.28);
      hole.lineTo(-0.18, 1.28);
      hole.closePath();
      s.holes.push(hole);
      break;
    }
    case 'F': {
      s.moveTo(-0.44, 0);
      s.lineTo(-0.44, 1.56);
      s.lineTo(0.46, 1.56);
      s.lineTo(0.46, 1.26);
      s.lineTo(-0.14, 1.26);
      s.lineTo(-0.14, 0.92);
      s.lineTo(0.32, 0.92);
      s.lineTo(0.32, 0.64);
      s.lineTo(-0.14, 0.64);
      s.lineTo(-0.14, 0);
      s.closePath();
      break;
    }
    case 'T': {
      s.moveTo(-0.16, 0);
      s.lineTo(-0.16, 1.26);
      s.lineTo(-0.52, 1.26);
      s.lineTo(-0.52, 1.56);
      s.lineTo(0.52, 1.56);
      s.lineTo(0.52, 1.26);
      s.lineTo(0.16, 1.26);
      s.lineTo(0.16, 0);
      s.closePath();
      break;
    }
    case 'U': {
      s.moveTo(-0.48, 0.22);
      s.lineTo(-0.48, 1.56);
      s.lineTo(-0.18, 1.56);
      s.lineTo(-0.18, 0.32);
      s.lineTo(0.18, 0.32);
      s.lineTo(0.18, 1.56);
      s.lineTo(0.48, 1.56);
      s.lineTo(0.48, 0.22);
      s.lineTo(0.28, 0);
      s.lineTo(-0.28, 0);
      s.closePath();
      break;
    }
    case 'D': {
      s.moveTo(-0.48, 0);
      s.lineTo(-0.48, 1.56);
      s.lineTo(0.24, 1.56);
      s.lineTo(0.5, 1.28);
      s.lineTo(0.5, 0.28);
      s.lineTo(0.24, 0);
      s.closePath();

      const hole = new THREE.Path();
      hole.moveTo(-0.18, 0.3);
      hole.lineTo(0.14, 0.3);
      hole.lineTo(0.2, 0.42);
      hole.lineTo(0.2, 1.14);
      hole.lineTo(0.14, 1.26);
      hole.lineTo(-0.18, 1.26);
      hole.closePath();
      s.holes.push(hole);
      break;
    }
    case 'I': {
      s.moveTo(-0.34, 0);
      s.lineTo(-0.34, 0.28);
      s.lineTo(-0.15, 0.28);
      s.lineTo(-0.15, 1.28);
      s.lineTo(-0.34, 1.28);
      s.lineTo(-0.34, 1.56);
      s.lineTo(0.34, 1.56);
      s.lineTo(0.34, 1.28);
      s.lineTo(0.15, 1.28);
      s.lineTo(0.15, 0.28);
      s.lineTo(0.34, 0.28);
      s.lineTo(0.34, 0);
      s.closePath();
      break;
    }
    case 'O':
    default: {
      s.moveTo(-0.3, 0);
      s.lineTo(-0.5, 0.24);
      s.lineTo(-0.5, 1.32);
      s.lineTo(-0.3, 1.56);
      s.lineTo(0.3, 1.56);
      s.lineTo(0.5, 1.32);
      s.lineTo(0.5, 0.24);
      s.lineTo(0.3, 0);
      s.closePath();

      const hole = new THREE.Path();
      hole.moveTo(-0.18, 0.32);
      hole.lineTo(0.18, 0.32);
      hole.lineTo(0.2, 1.24);
      hole.lineTo(-0.2, 1.24);
      hole.closePath();
      s.holes.push(hole);
      break;
    }
  }

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.46,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.035,
    bevelSegments: 2,
  });
  geo.translate(0, -CENTER_Y, -0.23);
  geo.computeVertexNormals();
  return geo;
}

const LETTER_SPECS: LetterSpec[] = [
  // Row 1: ASHRAF (centered near x = 0, z = 14.4)
  { char: 'A', homeX: -3.75, homeZ: 14.4, color: '#fff7ed' },
  { char: 'S', homeX: -2.25, homeZ: 14.4, color: '#fde68a' },
  { char: 'H', homeX: -0.75, homeZ: 14.4, color: '#fbbf24' },
  { char: 'R', homeX: 0.75, homeZ: 14.4, color: '#fff7ed' },
  { char: 'A', homeX: 2.25, homeZ: 14.4, color: '#fb923c' },
  { char: 'F', homeX: 3.75, homeZ: 14.4, color: '#f43f5e' },
  // Row 2: STUDIO (centered near x = 0, z = 17.6)
  { char: 'S', homeX: -3.75, homeZ: 17.6, color: '#2dd4bf' },
  { char: 'T', homeX: -2.25, homeZ: 17.6, color: '#fff7ed' },
  { char: 'U', homeX: -0.75, homeZ: 17.6, color: '#fbbf24' },
  { char: 'D', homeX: 0.75, homeZ: 17.6, color: '#fff7ed' },
  { char: 'I', homeX: 2.1, homeZ: 17.6, color: '#2dd4bf' },
  { char: 'O', homeX: 3.55, homeZ: 17.6, color: '#fb7185' },
];

export function BreakableText({ vehicleStateRef, resetSignal }: BreakableTextProps) {
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const soundCooldownRef = useRef(0);

  const geometries = useMemo(() => {
    const map: Record<string, THREE.ExtrudeGeometry> = {};
    for (const spec of LETTER_SPECS) {
      if (!map[spec.char]) {
        map[spec.char] = createLetterGeometry(spec.char);
      }
    }
    return map;
  }, []);

  const stateRef = useRef<LetterPhysics[]>(
    LETTER_SPECS.map((spec) => ({
      x: spec.homeX,
      y: CENTER_Y,
      z: spec.homeZ,
      vx: 0,
      vy: 0,
      vz: 0,
      rx: 0,
      ry: 0,
      rz: 0,
      vrx: 0,
      vry: 0,
      vrz: 0,
      broken: false,
    }))
  );

  // Reset letters upright when Respawn is triggered
  useEffect(() => {
    if (resetSignal === 0) return;
    stateRef.current.forEach((l, i) => {
      const spec = LETTER_SPECS[i];
      l.x = spec.homeX;
      l.y = CENTER_Y;
      l.z = spec.homeZ;
      l.vx = 0;
      l.vy = 0;
      l.vz = 0;
      l.rx = 0;
      l.ry = 0;
      l.rz = 0;
      l.vrx = 0;
      l.vry = 0;
      l.vrz = 0;
      l.broken = false;
    });
  }, [resetSignal]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.033);
    const car = vehicleStateRef.current;
    if (!car) return;

    if (soundCooldownRef.current > 0) {
      soundCooldownRef.current = Math.max(0, soundCooldownRef.current - dt);
    }

    const letters = stateRef.current;
    const carSpeed = Math.abs(car.speed);
    const carDirX = -Math.sin(car.yaw) * car.speed;
    const carDirZ = -Math.cos(car.yaw) * car.speed;

    for (let i = 0; i < letters.length; i++) {
      const l = letters[i];

      // Vehicle impact detection (ground + low-flying passes)
      const dx = l.x - car.x;
      const dz = l.z - car.z;
      const dist = Math.hypot(dx, dz);
      const heightDiff = Math.abs(car.y + 0.85 - l.y);

      if (dist < 2.25 && heightDiff < 2.15 && dist > 0.0001) {
        const nx = dx / dist;
        const nz = dz / dist;
        const impactStrength = Math.max(6.5, carSpeed * 0.95);

        l.vx = nx * impactStrength * 0.85 + carDirX * 0.55;
        l.vz = nz * impactStrength * 0.85 + carDirZ * 0.55;
        l.vy = Math.max(l.vy, 3.6 + Math.min(8, carSpeed * 0.25));
        l.vrx = (Math.random() - 0.5) * 9 + nz * 4;
        l.vry = (Math.random() - 0.5) * 10;
        l.vrz = (Math.random() - 0.5) * 9 - nx * 4;
        l.broken = true;

        // Nudge away slightly to avoid sticking inside the chassis
        l.x = car.x + nx * 2.28;
        l.z = car.z + nz * 2.28;

        if (soundCooldownRef.current === 0) {
          soundEngine.playCollision(Math.min(0.85, 0.3 + carSpeed * 0.02));
          soundCooldownRef.current = 0.09;
        }
      }

      if (l.broken) {
        l.vy -= 22 * dt;
        l.x += l.vx * dt;
        l.y += l.vy * dt;
        l.z += l.vz * dt;

        l.rx += l.vrx * dt;
        l.ry += l.vry * dt;
        l.rz += l.vrz * dt;

        const floorY = Math.max(getGroundHeight(l.x, l.z), -2.0) + 0.32;
        if (l.y < floorY) {
          l.y = floorY;
          if (Math.abs(l.vy) > 1.8) {
            l.vy = -l.vy * 0.36;
          } else {
            l.vy = 0;
          }
          l.vx *= Math.pow(0.08, dt);
          l.vz *= Math.pow(0.08, dt);
          l.vrx *= Math.pow(0.06, dt);
          l.vry *= Math.pow(0.06, dt);
          l.vrz *= Math.pow(0.06, dt);
        } else {
          l.vx *= Math.pow(0.55, dt);
          l.vz *= Math.pow(0.55, dt);
        }
      }

      const mesh = meshRefs.current[i];
      if (mesh) {
        mesh.position.set(l.x, l.y, l.z);
        mesh.rotation.set(l.rx, l.ry, l.rz);
      }
    }
  });

  return (
    <group>
      {/* Subtle Floor Accent Pad under ASHRAF STUDIO */}
      <mesh position={[0, 0.04, 16.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[10.8, 6.2]} />
        <meshStandardMaterial
          color="#1e293b"
          roughness={0.72}
          polygonOffset
          polygonOffsetFactor={-1}
        />
      </mesh>
      <mesh position={[0, 0.045, 12.95]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10.8, 0.14]} />
        <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.45} />
      </mesh>
      <mesh position={[0, 0.045, 19.05]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10.8, 0.14]} />
        <meshStandardMaterial color="#06b6d4" emissive="#06b6d4" emissiveIntensity={0.45} />
      </mesh>

      {LETTER_SPECS.map((spec, idx) => (
        <mesh
          key={`${spec.char}-${idx}`}
          ref={(el) => {
            meshRefs.current[idx] = el;
          }}
          geometry={geometries[spec.char]}
          position={[spec.homeX, CENTER_Y, spec.homeZ]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color={spec.color}
            emissive={spec.color}
            emissiveIntensity={0.22}
            roughness={0.32}
            metalness={0.3}
          />
        </mesh>
      ))}
    </group>
  );
}
