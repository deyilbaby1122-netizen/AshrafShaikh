import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getTerrainMeshHeight, WATER_LEVEL } from '../world/worldLayout';
import { GraphicsQuality } from '../settings/settingsTypes';

interface TerrainAndWaterProps {
  quality: GraphicsQuality;
  nightFactorRef: React.RefObject<number>;
}

// Natural crisp ocean blues across Day -> Sunset -> Night
const _dayWater = new THREE.Color('#1d8fe1');
const _sunsetWater = new THREE.Color('#27659c');
const _nightWater = new THREE.Color('#092244');
const _dayHorizon = new THREE.Color('#1368b0');
const _nightHorizon = new THREE.Color('#061128');

export function TerrainAndWater({ quality, nightFactorRef }: TerrainAndWaterProps) {
  const waterGeoRef = useRef<THREE.PlaneGeometry>(null);
  const waterMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const waterFoamRef = useRef<THREE.Mesh>(null);
  const horizonMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const terrainGeometry = useMemo(() => {
    const size = 250;
    const segments = quality === 'low' ? 76 : 112;
    const geo = new THREE.PlaneGeometry(size, size, segments, segments);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const color = new THREE.Color();

    const sandColor = new THREE.Color('#f7cfa4');
    const meadowColor = new THREE.Color('#ea7c4d');
    const lushColor = new THREE.Color('#dc6237');
    const sunlitGoldGrass = new THREE.Color('#f59f5b');
    const highlandColor = new THREE.Color('#c95332');
    const canyonColor = new THREE.Color('#ad4132');
    const rockColor = new THREE.Color('#6b5a6d');
    const seabedColor = new THREE.Color('#0f4c75');

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = getTerrainMeshHeight(x, z);
      pos.setY(i, y);

      if (y < WATER_LEVEL - 0.3) {
        color.copy(seabedColor);
      } else if (y < WATER_LEVEL + 1.05) {
        color.copy(sandColor);
      } else if (y > 6.8) {
        color.copy(rockColor);
      } else if (y > 3.2) {
        const t = (y - 3.2) / 3.6;
        color.copy(highlandColor).lerp(canyonColor, t * 0.65).lerp(rockColor, t * 0.45);
      } else {
        const variation = Math.sin(x * 0.085) * Math.cos(z * 0.085) * 0.5 + 0.5;
        const sunPatch = Math.sin((x + z) * 0.05) * 0.5 + 0.5;
        color.copy(meadowColor).lerp(lushColor, variation).lerp(sunlitGoldGrass, sunPatch * 0.32);
      }

      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, [quality]);

  // Bright neutral-blue wave & seafoam texture so material tint controls natural ocean hue
  const waterTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#dff4ff';
      ctx.fillRect(0, 0, 256, 256);

      // Soft sun-shimmer caustic bands
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.36)';
      ctx.lineWidth = 3;
      for (let y = 14; y < 256; y += 32) {
        ctx.beginPath();
        for (let x = 0; x <= 256; x += 16) {
          const wy = y + Math.sin((x / 256) * Math.PI * 4) * 5.5;
          if (x === 0) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(186, 230, 253, 0.25)';
      ctx.lineWidth = 2;
      for (let y = 28; y < 256; y += 32) {
        ctx.beginPath();
        for (let x = 0; x <= 256; x += 16) {
          const wy = y + Math.cos((x / 256) * Math.PI * 4) * 4;
          if (x === 0) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(42, 42);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  const waterSegments = quality === 'low' ? 28 : 48;

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const nf = nightFactorRef.current ?? 0;

    // Gentle live 3D ocean swells
    const geo = waterGeoRef.current;
    if (geo) {
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vy = pos.getY(i); // before -PI/2 X rotation, Y is world -Z
        const swell =
          Math.sin(vx * 0.065 + t * 1.45) * 0.09 +
          Math.cos(vy * 0.075 + t * 1.15) * 0.07;
        pos.setZ(i, swell);
      }
      pos.needsUpdate = true;
    }

    if (waterFoamRef.current) {
      waterFoamRef.current.position.y = WATER_LEVEL - 0.18 + Math.sin(t * 1.2) * 0.04;
    }

    waterTexture.offset.x = (t * 0.028) % 1;
    waterTexture.offset.y = (t * 0.016) % 1;

    if (waterMatRef.current) {
      if (nf < 0.5) {
        waterMatRef.current.color.copy(_dayWater).lerp(_sunsetWater, nf * 2);
      } else {
        waterMatRef.current.color.copy(_sunsetWater).lerp(_nightWater, (nf - 0.5) * 2);
      }
    }
    if (horizonMatRef.current) {
      horizonMatRef.current.color.copy(_dayHorizon).lerp(_nightHorizon, nf);
    }
  });

  return (
    <group>
      <mesh geometry={terrainGeometry} receiveShadow>
        <meshStandardMaterial
          vertexColors
          flatShading
          roughness={0.88}
          metalness={0.04}
        />
      </mesh>

      {/* Deep ocean underlayer for depth */}
      <mesh ref={waterFoamRef} position={[0, WATER_LEVEL - 0.22, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[900, 900]} />
        <meshBasicMaterial color="#0b3b66" transparent opacity={0.45} />
      </mesh>

      {/* Natural rippling ocean water surface */}
      <mesh
        position={[0, WATER_LEVEL, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry ref={waterGeoRef} args={[900, 900, waterSegments, waterSegments]} />
        <meshStandardMaterial
          ref={waterMatRef}
          map={waterTexture}
          color="#1d8fe1"
          roughness={0.14}
          metalness={0.28}
          transparent
          opacity={0.88}
        />
      </mesh>

      <mesh position={[0, -6, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[180, 440, 48]} />
        <meshBasicMaterial ref={horizonMatRef} color="#1368b0" />
      </mesh>
    </group>
  );
}
