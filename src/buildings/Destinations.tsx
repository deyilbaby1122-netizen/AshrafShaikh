import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { PROJECTS, TECHNOLOGIES, TechItem } from '../data/portfolioData';
import { getTerrainMeshHeight } from '../world/worldLayout';
import { SignBoard } from './SignBoard';

function TechEmblem({ tech }: { tech: TechItem }) {
  const ref = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = clock.elapsedTime * 1.1;
      ref.current.position.y = 2.55 + Math.sin(clock.elapsedTime * 2.1 + tech.name.length) * 0.18;
    }
  });

  return (
    <group ref={ref} position={[0, 2.55, 0]}>
      {tech.emblem === 'react' && (
        <>
          <mesh>
            <sphereGeometry args={[0.3, 14, 14]} />
            <meshStandardMaterial color={tech.color} emissive={tech.color} emissiveIntensity={0.5} />
          </mesh>
          {[0, Math.PI / 3, -Math.PI / 3].map((rot, i) => (
            <mesh key={i} rotation={[Math.PI / 3, rot, 0]}>
              <torusGeometry args={[0.78, 0.055, 8, 28]} />
              <meshStandardMaterial color={tech.color} emissive={tech.color} emissiveIntensity={0.4} />
            </mesh>
          ))}
        </>
      )}

      {tech.emblem === 'nextjs' && (
        <mesh>
          <octahedronGeometry args={[0.72, 0]} />
          <meshStandardMaterial color="#f8fafc" metalness={0.75} roughness={0.2} />
        </mesh>
      )}

      {tech.emblem === 'ts' && (
        <mesh rotation={[0.35, 0.4, 0]}>
          <boxGeometry args={[0.92, 0.92, 0.92]} />
          <meshStandardMaterial color={tech.color} roughness={0.3} metalness={0.35} />
        </mesh>
      )}

      {tech.emblem === 'js' && (
        <mesh rotation={[0.3, 0.5, 0.2]}>
          <dodecahedronGeometry args={[0.66, 0]} />
          <meshStandardMaterial color={tech.color} roughness={0.32} metalness={0.25} />
        </mesh>
      )}

      {tech.emblem === 'html' && (
        <mesh>
          <coneGeometry args={[0.68, 1.15, 5]} />
          <meshStandardMaterial color={tech.color} roughness={0.35} metalness={0.25} />
        </mesh>
      )}

      {tech.emblem === 'css' && (
        <mesh rotation={[Math.PI / 4, 0, 0]}>
          <torusKnotGeometry args={[0.45, 0.14, 48, 8, 2, 3]} />
          <meshStandardMaterial color={tech.color} roughness={0.28} metalness={0.4} />
        </mesh>
      )}

      {tech.emblem === 'git' && (
        <group>
          <mesh position={[0, -0.25, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 1.0, 8]} />
            <meshStandardMaterial color={tech.color} roughness={0.35} />
          </mesh>
          <mesh position={[0.25, 0.15, 0]} rotation={[0, 0, -0.55]}>
            <cylinderGeometry args={[0.08, 0.08, 0.72, 8]} />
            <meshStandardMaterial color={tech.color} roughness={0.35} />
          </mesh>
          {[
            [0, -0.55, 0],
            [0, 0.25, 0],
            [0.42, 0.42, 0],
          ].map((pos, i) => (
            <mesh key={i} position={pos as [number, number, number]}>
              <sphereGeometry args={[0.19, 12, 12]} />
              <meshStandardMaterial color="#f8fafc" emissive={tech.color} emissiveIntensity={0.45} />
            </mesh>
          ))}
        </group>
      )}

      {tech.emblem === 'github' && (
        <mesh>
          <icosahedronGeometry args={[0.68, 0]} />
          <meshStandardMaterial color={tech.color} emissive={tech.color} emissiveIntensity={0.35} roughness={0.25} />
        </mesh>
      )}
    </group>
  );
}

export function Destinations({ nightFactorRef }: { nightFactorRef: React.RefObject<number> }) {
  const prismRef = useRef<THREE.Mesh>(null);
  const trophyRef = useRef<THREE.Group>(null);
  const radarRef = useRef<THREE.Group>(null);
  const gyroOuterRef = useRef<THREE.Mesh>(null);
  const gyroInnerRef = useRef<THREE.Mesh>(null);
  const puraflowRef = useRef<THREE.Group>(null);

  const screenMatRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const homeWindowMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const lanternMatRef = useRef<THREE.MeshStandardMaterial>(null);

  // Load original project interface screenshots onto the 3D building front facades!
  const [coffeeTex, gamingTex, nextnovaTex, puraflowTex] = useTexture([
    PROJECTS[0].previewImage,
    PROJECTS[1].previewImage,
    PROJECTS[2].previewImage,
    PROJECTS[3].previewImage,
  ]);

  useEffect(() => {
    [coffeeTex, gamingTex, nextnovaTex, puraflowTex].forEach((tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
    });
  }, [coffeeTex, gamingTex, nextnovaTex, puraflowTex]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const nf = nightFactorRef.current ?? 0;

    if (prismRef.current) {
      prismRef.current.rotation.y = t * 0.9;
      prismRef.current.position.y = 7.4 + Math.sin(t * 2) * 0.28;
    }
    if (trophyRef.current) {
      trophyRef.current.rotation.y = -t * 1.1;
      trophyRef.current.position.y = 6.4 + Math.sin(t * 2.2) * 0.22;
    }
    if (radarRef.current) {
      radarRef.current.rotation.y = t * 0.85;
    }
    if (gyroOuterRef.current && gyroInnerRef.current) {
      gyroOuterRef.current.rotation.x = t * 0.7;
      gyroOuterRef.current.rotation.y = t * 0.5;
      gyroInnerRef.current.rotation.z = -t * 1.1;
      gyroInnerRef.current.rotation.x = t * 0.4;
    }
    if (puraflowRef.current) {
      puraflowRef.current.rotation.y = t * 0.8;
      puraflowRef.current.position.y = 5.6 + Math.sin(t * 2.3) * 0.24;
    }

    // Smooth dusk-to-night screen & window luminance
    const screenGlow = 0.28 + nf * 0.65;
    screenMatRefs.current.forEach((mat) => {
      if (mat) mat.emissiveIntensity = screenGlow;
    });
    if (homeWindowMatRef.current) {
      homeWindowMatRef.current.emissiveIntensity = 0.55 + nf * 1.1;
    }
    if (lanternMatRef.current) {
      lanternMatRef.current.emissiveIntensity = 1.2 + nf * 1.8;
    }
  });

  const summitY = getTerrainMeshHeight(68, -68);

  return (
    <group>
      {/* ========================================================= */}
      {/* AREA 01 — DEVELOPER HOME (0, 0, 8)                        */}
      {/* ========================================================= */}
      <group position={[0, 0, 4]}>
        <mesh position={[0, 0.25, 0]} receiveShadow castShadow>
          <boxGeometry args={[12.8, 0.5, 9.4]} />
          <meshStandardMaterial color="#475569" roughness={0.85} />
        </mesh>
        <mesh position={[-1.4, 2.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[8.4, 3.8, 7.2]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.72} />
        </mesh>
        <mesh position={[3.6, 2.0, 0.4]} castShadow receiveShadow>
          <boxGeometry args={[4.0, 3.1, 6.2]} />
          <meshStandardMaterial color="#b45309" roughness={0.78} />
        </mesh>
        <mesh position={[0.4, 4.4, 0.1]} castShadow>
          <boxGeometry args={[13.2, 0.42, 8.6]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} metalness={0.35} />
        </mesh>
        <mesh position={[-1.4, 2.2, 3.64]}>
          <planeGeometry args={[6.4, 2.6]} />
          <meshStandardMaterial
            ref={homeWindowMatRef}
            color="#fef3c7"
            emissive="#f59e0b"
            emissiveIntensity={0.75}
            roughness={0.15}
            metalness={0.4}
          />
        </mesh>
        {[-3, -1.5, 0, 1.5, 3].map((bx) => (
          <mesh key={bx} position={[bx, 5.15, 0]} castShadow>
            <boxGeometry args={[0.25, 0.2, 6.5]} />
            <meshStandardMaterial color="#78350f" roughness={0.8} />
          </mesh>
        ))}
        <SignBoard
          title="ASHRAF"
          subtitle="FRONT-END DEVELOPER"
          accent="#f59e0b"
          position={[0.4, 5.45, 3.9]}
          width={5.6}
          height={1.6}
        />
      </group>

      {/* ========================================================= */}
      {/* AREA 02 — PROJECT 01: COFFEE SHOP (-48, 0, 10)            */}
      {/* ========================================================= */}
      <group position={[-50, 0, 10]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0.2, 0]} receiveShadow castShadow>
          <boxGeometry args={[10.2, 0.4, 8.6]} />
          <meshStandardMaterial color="#78350f" roughness={0.85} />
        </mesh>
        <mesh position={[0, 2.1, -0.3]} castShadow receiveShadow>
          <boxGeometry args={[8.4, 3.4, 6.6]} />
          <meshStandardMaterial color="#fef3c7" roughness={0.75} />
        </mesh>
        <mesh position={[0, 3.95, -0.3]} castShadow>
          <boxGeometry args={[9.2, 0.45, 7.4]} />
          <meshStandardMaterial color="#451a03" roughness={0.6} />
        </mesh>
        {[-3.2, -1.92, -0.64, 0.64, 1.92, 3.2].map((ax, i) => (
          <mesh key={ax} position={[ax, 3.35, 3.5]} rotation={[0.32, 0, 0]} castShadow>
            <boxGeometry args={[1.28, 0.14, 1.5]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#d97706' : '#fffbeb'} roughness={0.7} />
          </mesh>
        ))}
        {/* Original Coffee Shop Interface Display Frame on Front */}
        <mesh position={[0, 1.85, 3.04]}>
          <boxGeometry args={[5.8, 3.1, 0.14]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.5} />
        </mesh>
        <mesh position={[0, 1.85, 3.12]}>
          <planeGeometry args={[5.5, 2.85]} />
          <meshStandardMaterial
            ref={(el) => {
              screenMatRefs.current[0] = el;
            }}
            map={coffeeTex}
            emissive="#ffffff"
            emissiveMap={coffeeTex}
            emissiveIntensity={0.35}
            roughness={0.25}
          />
        </mesh>
        {/* Rooftop Coffee Cup */}
        <group position={[0, 4.35, -0.3]}>
          <mesh position={[0, 0.1, 0]} castShadow>
            <cylinderGeometry args={[1.65, 1.2, 0.2, 20]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.95, 0]} castShadow>
            <cylinderGeometry args={[1.22, 0.9, 1.55, 20]} />
            <meshStandardMaterial color="#fffbeb" roughness={0.25} />
          </mesh>
          <mesh position={[0, 1.65, 0]}>
            <cylinderGeometry args={[1.12, 1.12, 0.08, 18]} />
            <meshStandardMaterial color="#451a03" roughness={0.2} />
          </mesh>
          <mesh position={[1.32, 0.95, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <torusGeometry args={[0.45, 0.14, 10, 18, Math.PI]} />
            <meshStandardMaterial color="#fffbeb" roughness={0.25} />
          </mesh>
        </group>
        <SignBoard
          title="COFFEE SHOP"
          subtitle="ARTISAN WEB SHOWCASE"
          accent="#d97706"
          position={[0, 4.45, 3.35]}
          width={5.0}
          height={1.35}
        />
      </group>

      {/* ========================================================= */}
      {/* AREA 02 — PROJECT 02: GAMING WEBSITE (-64, 0, -24)        */}
      {/* ========================================================= */}
      <group position={[-66, 0, -24]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0.22, 0]} receiveShadow castShadow>
          <boxGeometry args={[10.8, 0.44, 9.0]} />
          <meshStandardMaterial color="#0f172a" roughness={0.65} metalness={0.3} />
        </mesh>
        <mesh position={[0, 2.4, -0.4]} castShadow receiveShadow>
          <boxGeometry args={[8.8, 4.0, 6.8]} />
          <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.45} />
        </mesh>
        {[-3.55, 3.55].map((fx) => (
          <mesh key={fx} position={[fx, 2.7, 3.2]} rotation={[-0.18, 0, 0]} castShadow>
            <boxGeometry args={[0.45, 4.6, 0.8]} />
            <meshStandardMaterial
              color="#0f172a"
              emissive="#0ea5e9"
              emissiveIntensity={0.45}
              metalness={0.6}
            />
          </mesh>
        ))}
        {/* Original Gaming Website Interface Screen on Front */}
        <mesh position={[0, 2.15, 3.04]}>
          <boxGeometry args={[6.1, 3.2, 0.14]} />
          <meshStandardMaterial color="#020617" roughness={0.4} metalness={0.6} />
        </mesh>
        <mesh position={[0, 2.15, 3.12]}>
          <planeGeometry args={[5.8, 2.95]} />
          <meshStandardMaterial
            ref={(el) => {
              screenMatRefs.current[1] = el;
            }}
            map={gamingTex}
            emissive="#ffffff"
            emissiveMap={gamingTex}
            emissiveIntensity={0.35}
            roughness={0.22}
          />
        </mesh>
        <group ref={trophyRef} position={[0, 6.4, -0.4]}>
          <mesh castShadow>
            <octahedronGeometry args={[1.05, 0]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#0284c7"
              emissiveIntensity={0.7}
              metalness={0.8}
              roughness={0.15}
            />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.45, 0.08, 8, 28]} />
            <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.6} />
          </mesh>
        </group>
        <SignBoard
          title="GAMING WEB"
          subtitle="ESPORTS & GAME PORTAL"
          accent="#38bdf8"
          position={[0, 4.9, 3.35]}
          width={5.2}
          height={1.4}
        />
      </group>

      {/* ========================================================= */}
      {/* AREA 02 — PROJECT 03: NEXTNOVA (-44, 0, -48)              */}
      {/* ========================================================= */}
      <group position={[-44, 0, -51]}>
        <mesh position={[0, 0.2, 0]} receiveShadow castShadow>
          <boxGeometry args={[10.0, 0.4, 8.6]} />
          <meshStandardMaterial color="#334155" roughness={0.7} />
        </mesh>
        <mesh position={[-0.8, 2.0, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.8, 3.2, 6.2]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.5} />
        </mesh>
        {/* Original NextNova Interface Screen on Front */}
        <mesh position={[-0.8, 1.85, 3.14]}>
          <boxGeometry args={[5.5, 2.85, 0.14]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.5} />
        </mesh>
        <mesh position={[-0.8, 1.85, 3.22]}>
          <planeGeometry args={[5.2, 2.6]} />
          <meshStandardMaterial
            ref={(el) => {
              screenMatRefs.current[2] = el;
            }}
            map={nextnovaTex}
            emissive="#ffffff"
            emissiveMap={nextnovaTex}
            emissiveIntensity={0.35}
            roughness={0.22}
          />
        </mesh>
        <mesh position={[0.7, 4.4, 0.3]} castShadow receiveShadow>
          <boxGeometry args={[7.8, 2.2, 6.4]} />
          <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.4} />
        </mesh>
        <mesh position={[0.7, 3.32, 3.55]}>
          <boxGeometry args={[7.4, 0.16, 0.12]} />
          <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={1.6} />
        </mesh>
        <mesh ref={prismRef} position={[0.7, 7.4, 0.3]} castShadow>
          <icosahedronGeometry args={[1.1, 0]} />
          <meshStandardMaterial
            color="#10b981"
            emissive="#059669"
            emissiveIntensity={0.55}
            metalness={0.7}
            roughness={0.2}
          />
        </mesh>
        <SignBoard
          title="NEXTNOVA"
          subtitle="MODERN NEXT.JS STUDIO"
          accent="#10b981"
          position={[0.7, 4.5, 3.55]}
          width={5.0}
          height={1.4}
        />
      </group>

      {/* ========================================================= */}
      {/* AREA 02 — PROJECT 04: PURAFLOW (-66, 0, 28)               */}
      {/* ========================================================= */}
      <group position={[-66, 0, 28]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0.2, 0]} receiveShadow castShadow>
          <boxGeometry args={[10.0, 0.4, 8.6]} />
          <meshStandardMaterial color="#0f172a" roughness={0.65} />
        </mesh>
        <mesh position={[0, 2.0, -0.2]} castShadow receiveShadow>
          <boxGeometry args={[8.2, 3.2, 6.4]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.45} />
        </mesh>
        <mesh position={[0, 3.78, -0.1]} castShadow>
          <boxGeometry args={[9.0, 0.36, 7.2]} />
          <meshStandardMaterial color="#0891b2" roughness={0.35} metalness={0.35} />
        </mesh>
        {/* Original PuraFlow Interface Screen on Front */}
        <mesh position={[0, 1.9, 3.04]}>
          <boxGeometry args={[5.8, 2.95, 0.14]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.5} />
        </mesh>
        <mesh position={[0, 1.9, 3.12]}>
          <planeGeometry args={[5.5, 2.7]} />
          <meshStandardMaterial
            ref={(el) => {
              screenMatRefs.current[3] = el;
            }}
            map={puraflowTex}
            emissive="#ffffff"
            emissiveMap={puraflowTex}
            emissiveIntensity={0.35}
            roughness={0.22}
          />
        </mesh>
        <group ref={puraflowRef} position={[0, 5.6, -0.2]}>
          <mesh rotation={[Math.PI / 3, 0, 0]} castShadow>
            <torusGeometry args={[1.15, 0.16, 12, 32]} />
            <meshStandardMaterial
              color="#22d3ee"
              emissive="#06b6d4"
              emissiveIntensity={0.75}
              metalness={0.6}
              roughness={0.2}
            />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.55, 16, 16]} />
            <meshStandardMaterial
              color="#ecfeff"
              emissive="#06b6d4"
              emissiveIntensity={0.85}
              roughness={0.15}
            />
          </mesh>
        </group>
        <SignBoard
          title="PURAFLOW"
          subtitle="CLEAN FLOW WEB APP"
          accent="#06b6d4"
          position={[0, 4.45, 3.45]}
          width={5.0}
          height={1.35}
        />
      </group>

      {/* ========================================================= */}
      {/* AREA 03 — TECHNOLOGY PARK (46, 0, -34)                    */}
      {/* ========================================================= */}
      <group position={[46, 0, -34]}>
        <mesh position={[0, 0.55, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[2.5, 2.9, 1.1, 16]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.4} />
        </mesh>
        <mesh ref={gyroOuterRef} position={[0, 3.6, 0]} castShadow>
          <torusGeometry args={[1.85, 0.14, 12, 36]} />
          <meshStandardMaterial color="#6366f1" emissive="#4f46e5" emissiveIntensity={0.65} metalness={0.7} />
        </mesh>
        <mesh ref={gyroInnerRef} position={[0, 3.6, 0]} castShadow>
          <torusGeometry args={[1.25, 0.11, 10, 32]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.7} metalness={0.7} />
        </mesh>
        <mesh position={[0, 3.6, 0]}>
          <octahedronGeometry args={[0.55, 0]} />
          <meshStandardMaterial color="#f8fafc" emissive="#818cf8" emissiveIntensity={0.8} />
        </mesh>
        <SignBoard
          title="TECH PARK"
          subtitle="CORE STACK & TOOLS"
          accent="#6366f1"
          position={[0, 1.3, 2.75]}
          width={4.2}
          height={1.15}
        />

        {TECHNOLOGIES.map((tech, idx) => {
          const angle = (idx / TECHNOLOGIES.length) * Math.PI * 2;
          const ringRadius = 10.6;
          const px = Math.cos(angle) * ringRadius;
          const pz = Math.sin(angle) * ringRadius;
          const facing = Math.atan2(-px, -pz);
          return (
            <group key={tech.id} position={[px, 0, pz]} rotation={[0, facing, 0]}>
              <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0.95, 1.15, 1.5, 8]} />
                <meshStandardMaterial color="#1e293b" roughness={0.55} metalness={0.35} />
              </mesh>
              <mesh position={[0, 1.52, 0]}>
                <cylinderGeometry args={[0.98, 0.98, 0.08, 12]} />
                <meshStandardMaterial
                  color={tech.color}
                  emissive={tech.color}
                  emissiveIntensity={0.7}
                />
              </mesh>
              <TechEmblem tech={tech} />
              <SignBoard
                title={tech.name}
                accent={tech.color}
                position={[0, 0.85, 1.02]}
                width={2.1}
                height={0.72}
              />
            </group>
          );
        })}
      </group>

      {/* ========================================================= */}
      {/* AREA 04 — ABOUT ME OBSERVATORY (6, 0, -64)                */}
      {/* ========================================================= */}
      <group position={[6, 0, -64]}>
        <mesh position={[0, 0.28, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[6.4, 6.9, 0.56, 20]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.75} />
        </mesh>
        <mesh position={[0, 2.4, 0]} castShadow>
          <cylinderGeometry args={[4.4, 4.4, 3.8, 18]} />
          <meshStandardMaterial
            color="#334155"
            emissive="#ec4899"
            emissiveIntensity={0.32}
            metalness={0.5}
            roughness={0.25}
          />
        </mesh>
        {Array.from({ length: 8 }).map((_, idx) => {
          const a = (idx / 8) * Math.PI * 2;
          return (
            <mesh key={idx} position={[Math.cos(a) * 5.3, 2.4, Math.sin(a) * 5.3]} castShadow>
              <cylinderGeometry args={[0.3, 0.34, 3.9, 10]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.55} />
            </mesh>
          );
        })}
        <mesh position={[0, 4.35, 0]} castShadow>
          <cylinderGeometry args={[5.8, 5.9, 0.45, 20]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} />
        </mesh>
        <mesh position={[0, 4.7, 0]} castShadow>
          <sphereGeometry args={[4.3, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#be185d" roughness={0.35} metalness={0.5} />
        </mesh>
        <SignBoard
          title="ABOUT ME"
          subtitle="JOURNEY & GOALS"
          accent="#ec4899"
          position={[0, 5.2, 5.5]}
          width={4.6}
          height={1.35}
        />
      </group>

      {/* ========================================================= */}
      {/* AREA 05 — CONTACT STATION & PIER (58, 0, 24)              */}
      {/* ========================================================= */}
      <group position={[58, 0, 24]}>
        <mesh position={[0, 0.3, 0]} receiveShadow castShadow>
          <boxGeometry args={[9.0, 0.6, 9.0]} />
          <meshStandardMaterial color="#334155" roughness={0.8} />
        </mesh>
        <mesh position={[0, 4.2, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.6, 2.3, 7.2, 12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.6} />
        </mesh>
        <mesh position={[0, 4.5, 0]} castShadow>
          <cylinderGeometry args={[1.88, 2.02, 1.4, 12]} />
          <meshStandardMaterial color="#0d9488" roughness={0.5} />
        </mesh>
        <mesh position={[0, 8.2, 0]}>
          <cylinderGeometry args={[1.35, 1.35, 1.2, 12]} />
          <meshStandardMaterial
            ref={lanternMatRef}
            color="#99f6e4"
            emissive="#14b8a6"
            emissiveIntensity={1.6}
            roughness={0.15}
          />
        </mesh>
        <group ref={radarRef} position={[0, 9.4, 0]}>
          <mesh position={[0, 0.3, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.22, 0.8, 8]} />
            <meshStandardMaterial color="#334155" metalness={0.7} />
          </mesh>
          <mesh position={[0, 0.85, 0.35]} rotation={[0.85, 0, 0]} castShadow>
            <cylinderGeometry args={[1.15, 0.2, 0.35, 14]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.6} roughness={0.3} />
          </mesh>
        </group>
        <SignBoard
          title="CONTACT"
          subtitle="CONNECT WITH ASHRAF"
          accent="#14b8a6"
          position={[-4.6, 3.6, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          width={4.8}
          height={1.4}
        />

        <mesh position={[12, -0.5, 6]} receiveShadow castShadow>
          <boxGeometry args={[20, 0.35, 4.4]} />
          <meshStandardMaterial color="#785130" roughness={0.85} />
        </mesh>
        {[4, 9, 14, 19].map((px) => (
          <group key={px}>
            <mesh position={[px, -1.6, 4.1]}>
              <cylinderGeometry args={[0.2, 0.2, 2.4, 6]} />
              <meshStandardMaterial color="#4a321d" roughness={0.9} />
            </mesh>
            <mesh position={[px, -1.6, 7.9]}>
              <cylinderGeometry args={[0.2, 0.2, 2.4, 6]} />
              <meshStandardMaterial color="#4a321d" roughness={0.9} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ========================================================= */}
      {/* HIDDEN SECRET LANDMARKS                                   */}
      {/* ========================================================= */}
      <group position={[-74, 0.2, 50]}>
        <mesh position={[0, 0.15, 0]} castShadow>
          <cylinderGeometry args={[1.4, 1.6, 0.3, 10]} />
          <meshStandardMaterial color="#57534e" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.65, 0]}>
          <coneGeometry args={[0.45, 0.9, 6]} />
          <meshStandardMaterial color="#fb923c" emissive="#ea580c" emissiveIntensity={1.6} />
        </mesh>
        <SignBoard
          title="SECRET COVE"
          accent="#f59e0b"
          position={[0, 2.1, -2.5]}
          width={3.2}
          height={0.95}
        />
      </group>

      <group position={[68, summitY, -68]}>
        <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[3.2, 3.6, 0.4, 12]} />
          <meshStandardMaterial color="#475569" roughness={0.85} />
        </mesh>
        <SignBoard
          title="SUMMIT VISTA"
          subtitle="GREAT DRIVING!"
          accent="#a855f7"
          position={[0, 2.2, -2.2]}
          width={3.6}
          height={1.1}
        />
      </group>
    </group>
  );
}
