import { useMemo } from 'react';
import * as THREE from 'three';
import {
  BRIDGES,
  DESTINATIONS,
  getBridgeElevation,
  getTerrainMeshHeight,
  ROAD_CURVES,
} from '../world/worldLayout';

function buildRoadRibbonGeometry(
  curve: THREE.CatmullRomCurve3,
  width: number,
  segments: number,
  yOffset: number
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const points = curve.getPoints(segments);
  const halfW = width * 0.5;

  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const next = points[Math.min(points.length - 1, i + 1)];
    const prev = points[Math.max(0, i - 1)];
    const tangent = new THREE.Vector3().subVectors(next, prev).normalize();
    const side = new THREE.Vector3(-tangent.z, 0, tangent.x);

    const lx = p.x - side.x * halfW;
    const lz = p.z - side.z * halfW;
    const rx = p.x + side.x * halfW;
    const rz = p.z + side.z * halfW;

    const ly = getTerrainMeshHeight(lx, lz) + yOffset;
    const ry = getTerrainMeshHeight(rx, rz) + yOffset;

    positions.push(lx, ly, lz, rx, ry, rz);
    const v = (i / segments) * 12;
    uvs.push(0, v, 1, v);

    if (i < points.length - 1) {
      const base = i * 2;
      indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function RoadNetwork() {
  const asphaltTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#332b2d';
      ctx.fillRect(0, 0, 256, 256);

      // Subtle warm shoulders
      ctx.fillStyle = '#5e4f49';
      ctx.fillRect(0, 0, 14, 256);
      ctx.fillRect(242, 0, 14, 256);

      // Dashed center line
      ctx.fillStyle = '#fde047';
      ctx.fillRect(124, 24, 8, 92);
      ctx.fillRect(124, 152, 8, 92);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  const dirtTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#c47546';
      ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = '#a65a31';
      for (let i = 0; i < 40; i++) {
        ctx.fillRect((i * 37) % 120, (i * 53) % 120, 6, 6);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  const roadMeshes = useMemo(() => {
    return ROAD_CURVES.map((road) => ({
      id: road.id,
      isDirt: road.isDirt,
      geo: buildRoadRibbonGeometry(road.curve, road.width, 48, road.isDirt ? 0.08 : 0.09),
    }));
  }, []);

  return (
    <group>
      {/* Curved Asphalt & Dirt Roads */}
      {roadMeshes.map((road) => (
        <mesh key={road.id} geometry={road.geo} receiveShadow>
          <meshStandardMaterial
            map={road.isDirt ? dirtTexture : asphaltTexture}
            roughness={road.isDirt ? 0.95 : 0.78}
            metalness={0.05}
            polygonOffset
            polygonOffsetFactor={-1}
            polygonOffsetUnits={-1}
          />
        </mesh>
      ))}

      {/* Paved Plazas under Destinations & Spawn */}
      <mesh position={[0, 0.05, 24]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[10.5, 32]} />
        <meshStandardMaterial color="#2a2428" roughness={0.82} polygonOffset polygonOffsetFactor={-1} />
      </mesh>
      {DESTINATIONS.map((dest) => (
        <group key={dest.id} position={[dest.x, 0.06, dest.z]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <circleGeometry args={[dest.radius + 1.2, 32]} />
            <meshStandardMaterial
              color="#2a2428"
              roughness={0.8}
              polygonOffset
              polygonOffsetFactor={-1}
            />
          </mesh>
          <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[dest.radius + 0.8, dest.radius + 1.45, 36]} />
            <meshStandardMaterial
              color={dest.color}
              emissive={dest.color}
              emissiveIntensity={0.28}
              roughness={0.45}
            />
          </mesh>
        </group>
      ))}

      {/* Arched Lagoon Bridges */}
      {BRIDGES.map((bridge) => {
        const planks = 18;
        const plankLen = bridge.length / planks;
        return (
          <group key={bridge.id}>
            {/* Bridge arched deck planks */}
            {Array.from({ length: planks }).map((_, idx) => {
              const x = bridge.xCenter - bridge.length * 0.5 + (idx + 0.5) * plankLen;
              const y = getBridgeElevation(x, bridge.zCenter) ?? 0.5;
              const nextY = getBridgeElevation(x + 0.3, bridge.zCenter) ?? y;
              const tilt = Math.atan2(nextY - y, 0.3);
              return (
                <group key={idx} position={[x, y - 0.14, bridge.zCenter]} rotation={[0, 0, tilt]}>
                  <mesh receiveShadow castShadow>
                    <boxGeometry args={[plankLen + 0.08, 0.28, bridge.width]} />
                    <meshStandardMaterial
                      color={idx % 2 === 0 ? '#785130' : '#855a37'}
                      roughness={0.86}
                    />
                  </mesh>
                  {/* Side wood curbs & posts every 3 planks */}
                  <mesh position={[0, 0.25, -bridge.width * 0.5 + 0.18]} castShadow>
                    <boxGeometry args={[plankLen + 0.08, 0.22, 0.24]} />
                    <meshStandardMaterial color="#475569" roughness={0.7} />
                  </mesh>
                  <mesh position={[0, 0.25, bridge.width * 0.5 - 0.18]} castShadow>
                    <boxGeometry args={[plankLen + 0.08, 0.22, 0.24]} />
                    <meshStandardMaterial color="#475569" roughness={0.7} />
                  </mesh>
                  {idx % 3 === 0 && (
                    <>
                      <mesh position={[0, 0.72, -bridge.width * 0.5 + 0.18]} castShadow>
                        <boxGeometry args={[0.24, 0.9, 0.24]} />
                        <meshStandardMaterial color="#5c3d22" roughness={0.8} />
                      </mesh>
                      <mesh position={[0, 0.72, bridge.width * 0.5 - 0.18]} castShadow>
                        <boxGeometry args={[0.24, 0.9, 0.24]} />
                        <meshStandardMaterial color="#5c3d22" roughness={0.8} />
                      </mesh>
                    </>
                  )}
                </group>
              );
            })}
            {/* Bridge support pillars down into lagoon */}
            {[-5.5, 5.5].map((ox) => (
              <group key={ox}>
                <mesh
                  position={[bridge.xCenter + ox, -1.3, bridge.zCenter - bridge.width * 0.44]}
                  castShadow
                >
                  <cylinderGeometry args={[0.45, 0.55, 3.6, 8]} />
                  <meshStandardMaterial color="#475569" roughness={0.85} />
                </mesh>
                <mesh
                  position={[bridge.xCenter + ox, -1.3, bridge.zCenter + bridge.width * 0.44]}
                  castShadow
                >
                  <cylinderGeometry args={[0.45, 0.55, 3.6, 8]} />
                  <meshStandardMaterial color="#475569" roughness={0.85} />
                </mesh>
              </group>
            ))}
          </group>
        );
      })}
    </group>
  );
}
