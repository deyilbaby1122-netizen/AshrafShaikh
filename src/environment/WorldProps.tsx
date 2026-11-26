import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { WORLD_PROPS_DATA } from '../world/worldLayout';
import { VehicleState } from '../vehicle/vehiclePhysics';
import { GraphicsQuality } from '../settings/settingsTypes';
import {
  createCherryBarkTexture,
  createCherryBlossomGeometries,
  createSakuraClusterAtlasTexture,
  TREE_FORK_HEIGHT,
} from './cherryBlossomTree';

interface WorldPropsProps {
  vehicleStateRef: React.RefObject<VehicleState>;
  quality: GraphicsQuality;
  nightFactorRef: React.RefObject<number>;
}

interface DynamicCone {
  x: number;
  y: number;
  z: number;
  vx: number;
  vz: number;
  tiltX: number;
  tiltZ: number;
}

interface FloatingLeaf {
  x: number;
  y: number;
  z: number;
  speed: number;
  swayOffset: number;
  rotSpeedX: number;
  rotSpeedY: number;
  scale: number;
}

interface WindStreak {
  x: number;
  y: number;
  z: number;
  speed: number;
  length: number;
  phase: number;
}

const _dummy = new THREE.Object3D();

export function WorldProps({ vehicleStateRef, quality, nightFactorRef }: WorldPropsProps) {
  const { gl } = useThree();
  const skeletonRef = useRef<THREE.InstancedMesh>(null);
  const innerBoughsRef = useRef<THREE.InstancedMesh>(null);
  const outerCrownRef = useRef<THREE.InstancedMesh>(null);
  const rockRef = useRef<THREE.InstancedMesh>(null);
  const flowerRef = useRef<THREE.InstancedMesh>(null);
  const leafParticlesRef = useRef<THREE.InstancedMesh>(null);
  const windStreaksRef = useRef<THREE.InstancedMesh>(null);
  const coneRefs = useRef<(THREE.Group | null)[]>([]);
  const cloudsRef = useRef<THREE.Group>(null);
  const bulbMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const coneLightMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const treeGeos = useMemo(() => createCherryBlossomGeometries(), []);
  const barkTex = useMemo(() => {
    const tex = createCherryBarkTexture();
    tex.anisotropy = gl.capabilities.getMaxAnisotropy();
    return tex;
  }, [gl]);
  const sakuraTex = useMemo(() => {
    const tex = createSakuraClusterAtlasTexture();
    tex.anisotropy = gl.capabilities.getMaxAnisotropy();
    return tex;
  }, [gl]);
  const foliageDepthMat = useMemo(
    () =>
      new THREE.MeshDepthMaterial({
        depthPacking: THREE.RGBADepthPacking,
        map: sakuraTex,
        alphaTest: 0.34,
      }),
    [sakuraTex]
  );

  useEffect(() => {
    return () => {
      treeGeos.dispose();
      barkTex.dispose();
      sakuraTex.dispose();
      foliageDepthMat.dispose();
    };
  }, [treeGeos, barkTex, sakuraTex, foliageDepthMat]);

  const conesStateRef = useRef<DynamicCone[]>(
    WORLD_PROPS_DATA.cones.map((c) => ({
      x: c.x,
      y: c.y,
      z: c.z,
      vx: 0,
      vz: 0,
      tiltX: 0,
      tiltZ: 0,
    }))
  );

  const trees = WORLD_PROPS_DATA.trees;
  const rocks = WORLD_PROPS_DATA.rocks;
  const fallenPatchCount = trees.length * 3;

  const leafCount = quality === 'low' ? 85 : 170;
  const windStreakCount = quality === 'low' ? 14 : 26;

  const floatingLeavesRef = useRef<FloatingLeaf[]>([]);
  if (floatingLeavesRef.current.length !== leafCount) {
    floatingLeavesRef.current = Array.from({ length: leafCount }, (_, i) => {
      const a = (i * 137.5 * Math.PI) / 180;
      const r = 8 + ((i * 29) % 86);
      return {
        x: Math.cos(a) * r,
        y: 1.4 + ((i * 19) % 14),
        z: Math.sin(a) * r,
        speed: 2.2 + (i % 5) * 0.65,
        swayOffset: i * 0.73,
        rotSpeedX: 1.5 + (i % 4) * 0.6,
        rotSpeedY: 1.9 + (i % 3) * 0.7,
        scale: 0.85 + (i % 4) * 0.22,
      };
    });
  }

  const windStreaksStateRef = useRef<WindStreak[]>([]);
  if (windStreaksStateRef.current.length !== windStreakCount) {
    windStreaksStateRef.current = Array.from({ length: windStreakCount }, (_, i) => ({
      x: -95 + ((i * 37) % 190),
      y: 2.5 + ((i * 13) % 18),
      z: -95 + ((i * 53) % 190),
      speed: 9 + (i % 5) * 2.2,
      length: 0.8 + (i % 4) * 0.35,
      phase: i * 0.9,
    }));
  }

  const cloudPositions = useMemo(
    () => [
      { x: -60, y: 42, z: -50, s: 1.4 },
      { x: 45, y: 46, z: -65, s: 1.7 },
      { x: 75, y: 40, z: 25, s: 1.2 },
      { x: -75, y: 44, z: 45, s: 1.5 },
      { x: 10, y: 48, z: 75, s: 1.3 },
    ],
    []
  );

  // Initialize tree skeletons, cherry blossom colors, rocks, fallen petals & drifting petals
  useEffect(() => {
    const color = new THREE.Color();
    const innerColor = new THREE.Color();

    // Photo-accurate sakura pink lead with soft purple & blossom white trees
    const treeBlossomColors = [
      '#f8a5d1', // Photo sakura pink
      '#f592c7', // Rich sakura rose-pink
      '#fbc2e1', // Soft blush sakura
      '#f8a5d1', // Extra photo sakura pink
      '#d49ef9', // Lavender purple sakura
      '#fff6fa', // Pure white sakura
      '#f69dcd', // Warm cherry blossom pink
      '#dcb5fb', // Soft lilac sakura
    ];

    if (skeletonRef.current && innerBoughsRef.current && outerCrownRef.current) {
      trees.forEach((t, i) => {
        _dummy.position.set(t.x, t.y, t.z);
        _dummy.rotation.set(0, t.rotation, 0);
        _dummy.scale.setScalar(t.scale);
        _dummy.updateMatrix();
        skeletonRef.current!.setMatrixAt(i, _dummy.matrix);

        const blossomHex = treeBlossomColors[(t.variant + i) % treeBlossomColors.length];
        color.set(blossomHex);
        innerColor.set(blossomHex).multiplyScalar(0.9);

        innerBoughsRef.current!.setColorAt(i, innerColor);
        outerCrownRef.current!.setColorAt(i, color);
      });

      skeletonRef.current.instanceMatrix.needsUpdate = true;
      if (innerBoughsRef.current.instanceColor) innerBoughsRef.current.instanceColor.needsUpdate = true;
      if (outerCrownRef.current.instanceColor) outerCrownRef.current.instanceColor.needsUpdate = true;
      skeletonRef.current.computeBoundingSphere();
    }

    if (rockRef.current) {
      rocks.forEach((r, i) => {
        _dummy.position.set(r.x, r.y + 0.45 * r.scale, r.z);
        _dummy.rotation.set(0.2 * r.variant, r.rotation, 0.15);
        _dummy.scale.set(r.scale * 1.15, r.scale * 0.78, r.scale);
        _dummy.updateMatrix();
        rockRef.current!.setMatrixAt(i, _dummy.matrix);

        color.set(r.variant === 0 ? '#6e5c62' : '#574a4f');
        rockRef.current!.setColorAt(i, color);
      });
      rockRef.current.instanceMatrix.needsUpdate = true;
      if (rockRef.current.instanceColor) rockRef.current.instanceColor.needsUpdate = true;
      rockRef.current.computeBoundingSphere();
    }

    if (flowerRef.current) {
      trees.forEach((t, i) => {
        const blossomHex = treeBlossomColors[(t.variant + i) % treeBlossomColors.length];
        color.set(blossomHex);

        for (let p = 0; p < 3; p++) {
          const idx = i * 3 + p;
          const angle = i * 2.399 + p * 2.1;
          const offset = (1.15 + ((i + p) % 3) * 0.85) * t.scale;
          _dummy.position.set(
            t.x + Math.cos(angle) * offset,
            t.y + 0.04,
            t.z + Math.sin(angle) * offset
          );
          _dummy.rotation.set(0, angle, 0);
          _dummy.scale.setScalar((1.05 + (idx % 3) * 0.28) * t.scale);
          _dummy.updateMatrix();
          flowerRef.current!.setMatrixAt(idx, _dummy.matrix);
          flowerRef.current!.setColorAt(idx, color);
        }
      });
      flowerRef.current.instanceMatrix.needsUpdate = true;
      if (flowerRef.current.instanceColor) flowerRef.current.instanceColor.needsUpdate = true;
      flowerRef.current.computeBoundingSphere();
    }

    if (leafParticlesRef.current) {
      const leafPalette = ['#f8a5d1', '#f472b6', '#fbc2e1', '#d8b4fe', '#ffffff', '#f592c7'];
      for (let i = 0; i < leafCount; i++) {
        color.set(leafPalette[i % leafPalette.length]);
        leafParticlesRef.current.setColorAt(i, color);
      }
      if (leafParticlesRef.current.instanceColor) {
        leafParticlesRef.current.instanceColor.needsUpdate = true;
      }
    }
  }, [trees, rocks, leafCount]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.033);
    const t = clock.elapsedTime;
    const nf = nightFactorRef.current ?? 0;

    if (cloudsRef.current) {
      cloudsRef.current.rotation.y = t * 0.011;
    }

    if (bulbMatRef.current) {
      bulbMatRef.current.emissiveIntensity = 1.2 + nf * 2.5;
    }
    if (coneLightMatRef.current) {
      coneLightMatRef.current.opacity = THREE.MathUtils.clamp((nf - 0.15) * 0.14, 0, 0.12);
    }

    const car = vehicleStateRef.current;

    // 1. Live Breeze Sway on Sakura Blossom Boughs (kept tight to dark twigs)
    if (innerBoughsRef.current && outerCrownRef.current) {
      for (let i = 0; i < trees.length; i++) {
        const tree = trees[i];
        const windWave =
          Math.sin(t * 1.9 + tree.x * 0.11 + tree.z * 0.09) * 0.036 +
          Math.sin(t * 3.6 + i * 0.5) * 0.014;
        const rustle = Math.cos(t * 2.4 + tree.z * 0.13) * 0.024;

        let carGust = 0;
        if (car) {
          const dist = Math.hypot(car.x - tree.x, car.z - tree.z);
          if (dist < 7.0) {
            carGust = (1 - dist / 7.0) * Math.sin(t * 18) * 0.055;
          }
        }

        const swayX = windWave + carGust;
        const swayZ = rustle + carGust * 0.7;
        const forkY = tree.y + TREE_FORK_HEIGHT * tree.scale;

        _dummy.position.set(tree.x, forkY, tree.z);
        _dummy.rotation.set(swayZ * 0.55, tree.rotation + swayX * 0.12, -swayX * 0.6);
        _dummy.scale.setScalar(tree.scale);
        _dummy.updateMatrix();
        innerBoughsRef.current.setMatrixAt(i, _dummy.matrix);

        _dummy.rotation.set(swayZ * 0.9, tree.rotation + swayX * 0.22, -swayX * 0.95);
        _dummy.updateMatrix();
        outerCrownRef.current.setMatrixAt(i, _dummy.matrix);
      }

      innerBoughsRef.current.instanceMatrix.needsUpdate = true;
      outerCrownRef.current.instanceMatrix.needsUpdate = true;
    }

    // 2. Drifting Sakura Petals Moving in the Breeze
    if (leafParticlesRef.current) {
      const leaves = floatingLeavesRef.current;
      for (let i = 0; i < leaves.length; i++) {
        const l = leaves[i];
        l.x += l.speed * dt;
        l.z += Math.sin(t * 1.4 + l.swayOffset) * 1.2 * dt + l.speed * 0.28 * dt;
        l.y -= (0.42 + Math.sin(t * 2.2 + l.swayOffset) * 0.25) * dt;

        if (l.x > 105) l.x = -105;
        if (l.z > 105) l.z = -105;
        if (l.y < 0.2) {
          l.y = 11 + (i % 7);
          l.x = -90 + ((i * 31 + t * 7) % 180);
        }

        _dummy.position.set(l.x, l.y, l.z);
        _dummy.rotation.set(
          t * l.rotSpeedX + l.swayOffset,
          t * l.rotSpeedY,
          Math.sin(t * 2.5 + l.swayOffset) * 0.8
        );
        _dummy.scale.setScalar(l.scale);
        _dummy.updateMatrix();
        leafParticlesRef.current.setMatrixAt(i, _dummy.matrix);
      }
      leafParticlesRef.current.instanceMatrix.needsUpdate = true;
    }

    // 3. Moving Air / Wind Gust Streaks across the World
    if (windStreaksRef.current) {
      const streaks = windStreaksStateRef.current;
      for (let i = 0; i < streaks.length; i++) {
        const w = streaks[i];
        w.x += w.speed * dt;
        w.z += w.speed * 0.28 * dt;
        if (w.x > 115) w.x = -115;
        if (w.z > 115) w.z = -115;

        const wy = w.y + Math.sin(t * 1.6 + w.phase) * 0.45;
        _dummy.position.set(w.x, wy, w.z);
        _dummy.rotation.set(0, -0.27, 0);
        const pulse = 0.7 + Math.sin(t * 2.4 + w.phase) * 0.3;
        _dummy.scale.set(w.length * pulse, 1, 1);
        _dummy.updateMatrix();
        windStreaksRef.current.setMatrixAt(i, _dummy.matrix);
      }
      windStreaksRef.current.instanceMatrix.needsUpdate = true;
    }

    // 4. Knockable Road Cones
    if (!car) return;
    conesStateRef.current.forEach((cone, idx) => {
      const dx = cone.x - car.x;
      const dz = cone.z - car.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 1.9 && dist > 0.001) {
        const push = Math.max(4, Math.abs(car.speed) * 0.8);
        cone.vx = (dx / dist) * push;
        cone.vz = (dz / dist) * push;
      }

      if (Math.abs(cone.vx) > 0.05 || Math.abs(cone.vz) > 0.05) {
        cone.x += cone.vx * dt;
        cone.z += cone.vz * dt;
        cone.vx *= Math.pow(0.15, dt);
        cone.vz *= Math.pow(0.15, dt);
        cone.tiltX = THREE.MathUtils.clamp(cone.vz * 0.12, -1.25, 1.25);
        cone.tiltZ = THREE.MathUtils.clamp(-cone.vx * 0.12, -1.25, 1.25);
      } else {
        cone.tiltX = THREE.MathUtils.damp(cone.tiltX, 0, 5, dt);
        cone.tiltZ = THREE.MathUtils.damp(cone.tiltZ, 0, 5, dt);
      }

      const meshGroup = coneRefs.current[idx];
      if (meshGroup) {
        meshGroup.position.set(cone.x, cone.y, cone.z);
        meshGroup.rotation.set(cone.tiltX, 0, cone.tiltZ);
      }
    });
  });

  const streetlights = useMemo(() => {
    if (quality === 'low') {
      return WORLD_PROPS_DATA.streetlights.filter((_, idx) => idx % 2 === 0);
    }
    return WORLD_PROPS_DATA.streetlights;
  }, [quality]);

  const sharedBulbMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#fef3c7',
        emissive: '#fbbf24',
        emissiveIntensity: 1.5,
        roughness: 0.2,
      }),
    []
  );

  const sharedConeMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#fde68a',
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    []
  );

  // Sync refs to shared materials
  bulbMatRef.current = sharedBulbMat;
  coneLightMatRef.current = sharedConeMat;

  return (
    <group>
      {/* Photo-Detailed V-Forked Japanese Cherry Blossom Trees */}
      <instancedMesh
        ref={skeletonRef}
        args={[treeGeos.skeletonGeo, undefined, trees.length]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          map={barkTex}
          roughness={0.94}
          vertexColors
        />
      </instancedMesh>

      <instancedMesh
        ref={innerBoughsRef}
        args={[treeGeos.innerBoughsGeo, undefined, trees.length]}
        customDepthMaterial={foliageDepthMat}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <meshStandardMaterial
          map={sakuraTex}
          alphaTest={0.34}
          side={THREE.DoubleSide}
          roughness={0.82}
          vertexColors
        />
      </instancedMesh>

      <instancedMesh
        ref={outerCrownRef}
        args={[treeGeos.outerCrownGeo, undefined, trees.length]}
        customDepthMaterial={foliageDepthMat}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <meshStandardMaterial
          map={sakuraTex}
          alphaTest={0.32}
          side={THREE.DoubleSide}
          roughness={0.78}
          vertexColors
        />
      </instancedMesh>

      {/* Drifting Sakura Petals in the Breeze */}
      <instancedMesh
        ref={leafParticlesRef}
        args={[treeGeos.petalGeo, undefined, leafCount]}
        frustumCulled={false}
      >
        <meshBasicMaterial side={THREE.DoubleSide} />
      </instancedMesh>

      {/* Moving Air / Wind Gust Ribbons */}
      <instancedMesh
        ref={windStreaksRef}
        args={[undefined, undefined, windStreakCount]}
        frustumCulled={false}
      >
        <boxGeometry args={[4.2, 0.04, 0.05]} />
        <meshBasicMaterial color="#fff7ed" transparent opacity={0.22} depthWrite={false} />
      </instancedMesh>

      <instancedMesh ref={rockRef} args={[undefined, undefined, rocks.length]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.95, 0]} />
        <meshStandardMaterial roughness={0.92} flatShading />
      </instancedMesh>

      {/* Scattered Fallen Sakura Petals on Ground Beneath Trees */}
      <instancedMesh
        ref={flowerRef}
        args={[treeGeos.fallenCarpetGeo, undefined, fallenPatchCount]}
        receiveShadow
      >
        <meshStandardMaterial roughness={0.76} side={THREE.DoubleSide} vertexColors />
      </instancedMesh>

      {streetlights.map((lamp, idx) => (
        <group key={idx} position={[lamp.x, lamp.y, lamp.z]} rotation={[0, lamp.rotation, 0]}>
          <mesh position={[0, 2.2, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.12, 4.4, 6]} />
            <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.4} />
          </mesh>
          <mesh position={[0, 4.3, 0.35]}>
            <boxGeometry args={[0.12, 0.1, 0.85]} />
            <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.4} />
          </mesh>
          <mesh position={[0, 4.18, 0.7]} material={sharedBulbMat}>
            <sphereGeometry args={[0.2, 8, 8]} />
          </mesh>
          <mesh position={[0, 2.15, 0.7]} material={sharedConeMat}>
            <coneGeometry args={[1.65, 4.1, 10, 1, true]} />
          </mesh>
        </group>
      ))}

      {WORLD_PROPS_DATA.cones.map((cone, idx) => (
        <group
          key={idx}
          ref={(el) => {
            coneRefs.current[idx] = el;
          }}
          position={[cone.x, cone.y, cone.z]}
        >
          <mesh position={[0, 0.04, 0]}>
            <boxGeometry args={[0.55, 0.08, 0.55]} />
            <meshStandardMaterial color="#1e293b" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.38, 0]} castShadow>
            <coneGeometry args={[0.22, 0.65, 8]} />
            <meshStandardMaterial color="#f97316" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.42, 0]}>
            <cylinderGeometry args={[0.11, 0.14, 0.12, 8]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.4} />
          </mesh>
        </group>
      ))}

      <group ref={cloudsRef}>
        {cloudPositions.map((c, idx) => (
          <group key={idx} position={[c.x, c.y, c.z]} scale={c.s}>
            <mesh position={[0, 0, 0]}>
              <dodecahedronGeometry args={[3.4, 0]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.95} flatShading />
            </mesh>
            <mesh position={[2.8, -0.5, 0.4]}>
              <dodecahedronGeometry args={[2.5, 0]} />
              <meshStandardMaterial color="#f1f5f9" roughness={0.95} flatShading />
            </mesh>
            <mesh position={[-2.6, -0.6, -0.3]}>
              <dodecahedronGeometry args={[2.3, 0]} />
              <meshStandardMaterial color="#f1f5f9" roughness={0.95} flatShading />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
