import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CarModelId } from '../settings/settingsTypes';
import { VehicleState } from './vehiclePhysics';

interface PlayerVehicleProps {
  vehicleStateRef: React.RefObject<VehicleState>;
  carModel: CarModelId;
  carColor: string;
  nightFactorRef: React.RefObject<number>;
}

export function PlayerVehicle({
  vehicleStateRef,
  carModel,
  carColor,
  nightFactorRef,
}: PlayerVehicleProps) {
  const rootRef = useRef<THREE.Group>(null);
  const bodySuspensionRef = useRef<THREE.Group>(null);
  const frontLeftPivotRef = useRef<THREE.Group>(null);
  const frontRightPivotRef = useRef<THREE.Group>(null);
  const wheelRefs = useRef<(THREE.Group | null)[]>([null, null, null, null]);
  const flameLeftRef = useRef<THREE.Mesh>(null);
  const flameRightRef = useRef<THREE.Mesh>(null);
  const wakeRingRef = useRef<THREE.Mesh>(null);
  const brakeLightMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const taillightRightMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const headlightLeftMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const headlightRightMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const beamLeftMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const beamRightMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const headSpotLightRef = useRef<THREE.PointLight>(null);
  const contactShadowRef = useRef<THREE.Mesh>(null);
  const contactShadowMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const thrusterFanRefs = useRef<(THREE.Group | null)[]>([null, null, null, null]);
  const thrusterPodRefs = useRef<(THREE.Group | null)[]>([null, null, null, null]);

  // Monster Truck sculpted pickup body
  const monsterBodyGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-2.15, 0.92);
    shape.lineTo(2.15, 0.92);
    shape.lineTo(2.22, 1.48);
    shape.lineTo(1.22, 1.56);
    shape.lineTo(0.82, 2.18);
    shape.lineTo(-0.78, 2.18);
    shape.lineTo(-1.05, 1.58);
    shape.lineTo(-2.15, 1.54);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 1.94,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.08,
      bevelSegments: 3,
    });
    geo.translate(0, 0, -0.97);
    geo.rotateY(Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Coupe body geometry
  const coupeGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-2.05, 0.28);
    shape.lineTo(1.95, 0.28);
    shape.lineTo(2.05, 0.56);
    shape.lineTo(1.78, 0.84);
    shape.lineTo(0.85, 0.92);
    shape.lineTo(0.28, 1.38);
    shape.lineTo(-0.88, 1.38);
    shape.lineTo(-1.55, 0.94);
    shape.lineTo(-2.02, 0.86);
    shape.lineTo(-2.08, 0.45);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 1.72,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.08,
      bevelSegments: 3,
    });
    geo.translate(0, 0, -0.86);
    geo.rotateY(Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }, []);

  const coupeGlassGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-1.26, 0.9);
    shape.lineTo(0.75, 0.9);
    shape.lineTo(0.25, 1.33);
    shape.lineTo(-0.82, 1.33);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 1.48,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.04,
      bevelSegments: 2,
    });
    geo.translate(0, 0, -0.74);
    geo.rotateY(Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Aero Supercar wedge geometry
  const supercarGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-2.22, 0.24);
    shape.lineTo(2.18, 0.24);
    shape.lineTo(2.26, 0.48);
    shape.lineTo(1.45, 0.72);
    shape.lineTo(0.45, 1.12);
    shape.lineTo(-0.72, 1.12);
    shape.lineTo(-1.7, 0.74);
    shape.lineTo(-2.22, 0.68);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 1.88,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.07,
      bevelSegments: 3,
    });
    geo.translate(0, 0, -0.94);
    geo.rotateY(Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }, []);

  const supercarGlassGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-1.18, 0.74);
    shape.lineTo(0.95, 0.74);
    shape.lineTo(0.32, 1.09);
    shape.lineTo(-0.62, 1.09);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 1.46,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.03,
      bevelSegments: 2,
    });
    geo.translate(0, 0, -0.73);
    geo.rotateY(Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Trail 4x4 SUV geometry
  const suvGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-2.0, 0.44);
    shape.lineTo(1.98, 0.44);
    shape.lineTo(2.04, 0.96);
    shape.lineTo(1.38, 1.04);
    shape.lineTo(1.06, 1.66);
    shape.lineTo(-1.68, 1.66);
    shape.lineTo(-1.98, 1.04);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 1.82,
      bevelEnabled: true,
      bevelThickness: 0.09,
      bevelSize: 0.06,
      bevelSegments: 2,
    });
    geo.translate(0, 0, -0.91);
    geo.rotateY(Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Sky Cruiser (Flying Car) futuristic aero body
  const flyingBodyGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-2.28, 0.36);
    shape.lineTo(2.15, 0.34);
    shape.lineTo(2.35, 0.62);
    shape.lineTo(1.55, 0.86);
    shape.lineTo(0.45, 1.24);
    shape.lineTo(-0.78, 1.24);
    shape.lineTo(-1.75, 0.82);
    shape.lineTo(-2.26, 0.66);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 1.92,
      bevelEnabled: true,
      bevelThickness: 0.11,
      bevelSize: 0.08,
      bevelSegments: 3,
    });
    geo.translate(0, 0, -0.96);
    geo.rotateY(Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }, []);

  const flyingCanopyGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-1.35, 0.84);
    shape.lineTo(0.95, 0.84);
    shape.lineTo(0.38, 1.22);
    shape.lineTo(-0.7, 1.22);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 1.44,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.04,
      bevelSegments: 2,
    });
    geo.translate(0, 0, -0.72);
    geo.rotateY(Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }, []);

  const contactShadowTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(64, 64, 12, 64, 64, 60);
      grad.addColorStop(0, 'rgba(6, 10, 18, 0.62)');
      grad.addColorStop(0.65, 'rgba(6, 10, 18, 0.24)');
      grad.addColorStop(1, 'rgba(6, 10, 18, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useFrame(({ clock }) => {
    const state = vehicleStateRef.current;
    if (!state || !rootRef.current) return;

    const nightFactor = nightFactorRef.current ?? 0;

    rootRef.current.position.set(state.x, state.y, state.z);
    rootRef.current.rotation.y = state.yaw;

    if (bodySuspensionRef.current) {
      bodySuspensionRef.current.rotation.x = state.pitch;
      bodySuspensionRef.current.rotation.z = state.roll;
      bodySuspensionRef.current.position.y = state.suspensionOffset;
    }

    if (frontLeftPivotRef.current) {
      frontLeftPivotRef.current.rotation.y = state.steerAngle;
    }
    if (frontRightPivotRef.current) {
      frontRightPivotRef.current.rotation.y = state.steerAngle;
    }

    for (let i = 0; i < 4; i++) {
      const wheel = wheelRefs.current[i];
      if (wheel) {
        wheel.rotation.x = -state.wheelSpin;
      }
    }

    // Smoothly transition brake/tail/headlights with real-life dusk/night cycle
    const tailEmissive = state.isBraking ? 3.5 : 0.9 + nightFactor * 1.4;
    if (brakeLightMatRef.current) brakeLightMatRef.current.emissiveIntensity = tailEmissive;
    if (taillightRightMatRef.current) taillightRightMatRef.current.emissiveIntensity = tailEmissive;

    const headEmissive = 1.6 + nightFactor * 2.4;
    if (headlightLeftMatRef.current) headlightLeftMatRef.current.emissiveIntensity = headEmissive;
    if (headlightRightMatRef.current) headlightRightMatRef.current.emissiveIntensity = headEmissive;

    const beamAlpha = THREE.MathUtils.clamp((nightFactor - 0.15) * 0.22, 0, 0.18);
    if (beamLeftMatRef.current) beamLeftMatRef.current.opacity = beamAlpha;
    if (beamRightMatRef.current) beamRightMatRef.current.opacity = beamAlpha;
    if (headSpotLightRef.current) {
      headSpotLightRef.current.intensity = THREE.MathUtils.clamp((nightFactor - 0.15) * 26, 0, 22);
    }

    // Water wake ripple ring when driving on water
    if (wakeRingRef.current) {
      wakeRingRef.current.visible = state.isOnWater;
      if (state.isOnWater) {
        const pulse = 1 + ((clock.elapsedTime * 2.4) % 1) * 0.65;
        wakeRingRef.current.scale.set(pulse, pulse, 1);
      }
    }

    const boostPulse = 0.85 + Math.sin(clock.elapsedTime * 42) * 0.25;
    if (flameLeftRef.current && flameRightRef.current) {
      flameLeftRef.current.visible = state.isBoosting || (carModel === 'flying' && Math.abs(state.speed) > 4);
      flameRightRef.current.visible = state.isBoosting || (carModel === 'flying' && Math.abs(state.speed) > 4);
      if (flameLeftRef.current.visible) {
        const mult = state.isBoosting ? 1.5 : 0.75;
        flameLeftRef.current.scale.set(1, 1, boostPulse * mult);
        flameRightRef.current.scale.set(1, 1, boostPulse * mult);
      }
    }

    // Contact shadow stays projected on ground/water and fades gently at altitude
    if (contactShadowRef.current && contactShadowMatRef.current) {
      contactShadowRef.current.position.y = Math.max(-48, -state.altitude + 0.04);
      const altScale = Math.max(0.42, 1 - state.altitude * 0.014);
      contactShadowRef.current.scale.set(altScale, altScale, 1);
      contactShadowMatRef.current.opacity = Math.max(0.16, 0.72 - state.altitude * 0.015);
    }

    // Spin & vector VTOL hover thruster fans on the Flying Car
    if (carModel === 'flying') {
      const fanSpeed = 16 + Math.abs(state.speed) * 0.75 + Math.abs(state.vy) * 0.8;
      const forwardTilt = THREE.MathUtils.clamp(state.speed * 0.014, -0.22, 0.35);
      for (let i = 0; i < 4; i++) {
        const fan = thrusterFanRefs.current[i];
        if (fan) fan.rotation.y = clock.elapsedTime * fanSpeed * (i % 2 === 0 ? 1 : -1);
        const pod = thrusterPodRefs.current[i];
        if (pod) pod.rotation.x = -forwardTilt;
      }
    }
  });

  const isMonster = carModel === 'monster';
  const isFlyingModel = carModel === 'flying';
  const wheelRadius = isMonster ? 0.76 : carModel === 'suv' ? 0.5 : 0.44;
  const wheelWidth = isMonster ? 0.58 : carModel === 'suv' ? 0.38 : 0.34;
  const wheelY = wheelRadius;
  const wheelX = isMonster ? 1.24 : carModel === 'supercar' ? 1.04 : 0.98;
  const wheelZ = isMonster ? 1.42 : 1.28;

  const renderWheel = (idx: number, isLeft: boolean) => (
    <group
      ref={(el) => {
        wheelRefs.current[idx] = el;
      }}
    >
      {/* Heavy rubber tire */}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[wheelRadius, wheelRadius, wheelWidth, 20]} />
        <meshStandardMaterial color="#151922" roughness={0.9} metalness={0.08} />
      </mesh>
      {/* Knobby Monster Truck tread ribs */}
      {isMonster &&
        [0, 1, 2, 3, 4, 5].map((tIdx) => (
          <mesh key={tIdx} rotation={[(tIdx / 6) * Math.PI, 0, 0]}>
            <boxGeometry args={[wheelWidth + 0.04, wheelRadius * 2.08, 0.14]} />
            <meshStandardMaterial color="#0f172a" roughness={0.95} />
          </mesh>
        ))}
      {/* Alloy rim */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[wheelRadius * 0.56, wheelRadius * 0.56, wheelWidth + 0.02, 14]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.24} metalness={0.85} />
      </mesh>
      {/* Center colored hub */}
      <mesh
        position={[isLeft ? -wheelWidth * 0.53 : wheelWidth * 0.53, 0, 0]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <cylinderGeometry args={[wheelRadius * 0.24, wheelRadius * 0.24, 0.06, 10]} />
        <meshStandardMaterial color={carColor} roughness={0.3} metalness={0.6} />
      </mesh>
      {/* Cross spokes */}
      <mesh position={[isLeft ? -wheelWidth * 0.51 : wheelWidth * 0.51, 0, 0]}>
        <boxGeometry args={[0.04, wheelRadius * 0.95, 0.1]} />
        <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.7} />
      </mesh>
      <mesh position={[isLeft ? -wheelWidth * 0.51 : wheelWidth * 0.51, 0, 0]}>
        <boxGeometry args={[0.04, 0.1, wheelRadius * 0.95]} />
        <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.7} />
      </mesh>
    </group>
  );

  const headlightY = isMonster
    ? 1.24
    : isFlyingModel
      ? 0.56
      : carModel === 'suv'
        ? 0.8
        : carModel === 'supercar'
          ? 0.52
          : 0.58;
  const headlightZ = isMonster ? -2.23 : isFlyingModel ? -2.28 : carModel === 'supercar' ? -2.22 : -2.05;
  const headlightX = isMonster ? 0.72 : isFlyingModel ? 0.68 : carModel === 'supercar' ? 0.72 : 0.68;

  const taillightY = isMonster ? 1.25 : isFlyingModel ? 0.66 : carModel === 'suv' ? 0.85 : 0.62;
  const taillightZ = isMonster ? 2.2 : isFlyingModel ? 2.28 : 2.08;

  return (
    <group ref={rootRef}>
      {/* Grounding contact shadow */}
      <mesh
        ref={contactShadowRef}
        position={[0, 0.04, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        renderOrder={1}
      >
        <planeGeometry args={[isMonster ? 4.4 : isFlyingModel ? 4.8 : 3.5, isMonster ? 6.0 : 5.4]} />
        <meshBasicMaterial
          ref={contactShadowMatRef}
          map={contactShadowTexture}
          transparent
          depthWrite={false}
          opacity={0.72}
        />
      </mesh>

      {/* Water surface wake ring when floating/driving on water */}
      <mesh
        ref={wakeRingRef}
        position={[0, 0.16, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={false}
      >
        <ringGeometry args={[2.1, 2.65, 32]} />
        <meshBasicMaterial color="#e0f2fe" transparent opacity={0.55} side={THREE.DoubleSide} />
      </mesh>

      <group ref={bodySuspensionRef}>
        {/* ===================================================== */}
        {/* MODEL 0: MONSTER TRUCK (DEFAULT)                      */}
        {/* ===================================================== */}
        {carModel === 'monster' && (
          <>
            {/* Lifted painted truck body */}
            <mesh geometry={monsterBodyGeometry} castShadow receiveShadow>
              <meshPhysicalMaterial
                color={carColor}
                roughness={0.25}
                metalness={0.46}
                clearcoat={0.85}
                clearcoatRoughness={0.14}
              />
            </mesh>

            {/* Tinted cab windows */}
            <mesh position={[0, 1.84, -0.05]}>
              <boxGeometry args={[2.02, 0.52, 1.72]} />
              <meshStandardMaterial color="#0f172a" roughness={0.12} metalness={0.78} />
            </mesh>

            {/* Heavy-duty lifted steel frame & axles */}
            <mesh position={[0, 0.78, 0]} castShadow>
              <boxGeometry args={[1.4, 0.24, 3.8]} />
              <meshStandardMaterial color="#1e293b" roughness={0.65} metalness={0.5} />
            </mesh>
            <mesh position={[0, 0.76, -wheelZ]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.12, 0.12, 2.3, 10]} />
              <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.76, wheelZ]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.12, 0.12, 2.3, 10]} />
              <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.35} />
            </mesh>

            {/* Colored coil-over suspension struts */}
            {[
              [-0.82, -wheelZ],
              [0.82, -wheelZ],
              [-0.82, wheelZ],
              [0.82, wheelZ],
            ].map(([sx, sz], idx) => (
              <mesh key={idx} position={[sx, 0.92, sz]} castShadow>
                <cylinderGeometry args={[0.09, 0.09, 0.65, 8]} />
                <meshStandardMaterial color="#f59e0b" metalness={0.6} roughness={0.3} />
              </mesh>
            ))}

            {/* Steel front bull bar */}
            <mesh position={[0, 1.08, -2.26]} castShadow>
              <boxGeometry args={[1.85, 0.34, 0.22]} />
              <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.35} />
            </mesh>

            {/* Roll bar in pickup bed + 4 roof spotlights */}
            <mesh position={[-0.78, 1.92, 1.08]} castShadow>
              <cylinderGeometry args={[0.07, 0.07, 0.88, 8]} />
              <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[0.78, 1.92, 1.08]} castShadow>
              <cylinderGeometry args={[0.07, 0.07, 0.88, 8]} />
              <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[0, 2.34, 1.08]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.07, 0.07, 1.64, 8]} />
              <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
            </mesh>
            {[-0.55, -0.18, 0.18, 0.55].map((lx) => (
              <mesh key={lx} position={[lx, 2.46, 1.02]}>
                <cylinderGeometry args={[0.11, 0.11, 0.1, 10]} />
                <meshStandardMaterial
                  color="#fef9c3"
                  emissive="#fde047"
                  emissiveIntensity={2.2}
                />
              </mesh>
            ))}

            {/* Dual chrome exhaust stacks */}
            <mesh position={[-0.86, 1.85, 1.72]} castShadow>
              <cylinderGeometry args={[0.08, 0.09, 0.95, 10]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.18} />
            </mesh>
            <mesh position={[0.86, 1.85, 1.72]} castShadow>
              <cylinderGeometry args={[0.08, 0.09, 0.95, 10]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.18} />
            </mesh>
          </>
        )}

        {/* ===================================================== */}
        {/* MODEL 1: RALLY COUPE                                  */}
        {/* ===================================================== */}
        {carModel === 'coupe' && (
          <>
            <mesh geometry={coupeGeometry} castShadow receiveShadow>
              <meshPhysicalMaterial
                color={carColor}
                roughness={0.22}
                metalness={0.48}
                clearcoat={0.85}
                clearcoatRoughness={0.14}
              />
            </mesh>
            <mesh geometry={coupeGlassGeometry} castShadow>
              <meshStandardMaterial color="#0f172a" roughness={0.12} metalness={0.75} />
            </mesh>
            <mesh position={[0, 0.27, 0]} castShadow>
              <boxGeometry args={[1.92, 0.16, 4.16]} />
              <meshStandardMaterial color="#1e293b" roughness={0.8} metalness={0.2} />
            </mesh>
            <mesh position={[0, 0.25, -2.14]} castShadow>
              <boxGeometry args={[1.86, 0.08, 0.28]} />
              <meshStandardMaterial color="#0f172a" roughness={0.6} metalness={0.35} />
            </mesh>
            <group position={[0, 1.06, 1.88]}>
              <mesh position={[-0.55, -0.1, 0]} castShadow>
                <boxGeometry args={[0.08, 0.22, 0.18]} />
                <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.6} />
              </mesh>
              <mesh position={[0.55, -0.1, 0]} castShadow>
                <boxGeometry args={[0.08, 0.22, 0.18]} />
                <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.6} />
              </mesh>
              <mesh castShadow>
                <boxGeometry args={[1.88, 0.07, 0.34]} />
                <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.65} />
              </mesh>
            </group>
            <mesh position={[-0.52, 1.44, 0.3]} castShadow>
              <boxGeometry args={[0.08, 0.08, 0.95]} />
              <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.7} />
            </mesh>
            <mesh position={[0.52, 1.44, 0.3]} castShadow>
              <boxGeometry args={[0.08, 0.08, 0.95]} />
              <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.7} />
            </mesh>
          </>
        )}

        {/* ===================================================== */}
        {/* MODEL 2: AERO SUPERCAR                                */}
        {/* ===================================================== */}
        {carModel === 'supercar' && (
          <>
            <mesh geometry={supercarGeometry} castShadow receiveShadow>
              <meshPhysicalMaterial
                color={carColor}
                roughness={0.18}
                metalness={0.58}
                clearcoat={0.95}
                clearcoatRoughness={0.1}
              />
            </mesh>
            <mesh geometry={supercarGlassGeometry} castShadow>
              <meshStandardMaterial color="#090d16" roughness={0.1} metalness={0.85} />
            </mesh>
            <mesh position={[0, 0.22, 0]} castShadow>
              <boxGeometry args={[2.06, 0.1, 4.46]} />
              <meshStandardMaterial color="#0f172a" roughness={0.55} metalness={0.4} />
            </mesh>
            <group position={[0, 0.94, 2.02]}>
              <mesh position={[-0.65, -0.14, 0]} castShadow>
                <boxGeometry args={[0.08, 0.28, 0.24]} />
                <meshStandardMaterial color="#0f172a" metalness={0.7} />
              </mesh>
              <mesh position={[0.65, -0.14, 0]} castShadow>
                <boxGeometry args={[0.08, 0.28, 0.24]} />
                <meshStandardMaterial color="#0f172a" metalness={0.7} />
              </mesh>
              <mesh castShadow>
                <boxGeometry args={[2.06, 0.06, 0.42]} />
                <meshStandardMaterial color="#111827" roughness={0.3} metalness={0.7} />
              </mesh>
            </group>
          </>
        )}

        {/* ===================================================== */}
        {/* MODEL 3: TRAIL 4x4 SUV                                */}
        {/* ===================================================== */}
        {carModel === 'suv' && (
          <>
            <mesh geometry={suvGeometry} castShadow receiveShadow>
              <meshPhysicalMaterial
                color={carColor}
                roughness={0.32}
                metalness={0.35}
                clearcoat={0.65}
                clearcoatRoughness={0.2}
              />
            </mesh>
            <mesh position={[0, 1.32, 0.28]}>
              <boxGeometry args={[1.88, 0.46, 2.55]} />
              <meshStandardMaterial color="#0f172a" roughness={0.15} metalness={0.75} />
            </mesh>
            <mesh position={[0, 0.44, -2.06]} castShadow>
              <boxGeometry args={[1.98, 0.22, 0.26]} />
              <meshStandardMaterial color="#1e293b" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.44, 2.04]} castShadow>
              <boxGeometry args={[1.98, 0.22, 0.24]} />
              <meshStandardMaterial color="#1e293b" roughness={0.8} />
            </mesh>
            <mesh position={[0, 1.05, 2.16]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.42, 0.42, 0.24, 16]} />
              <meshStandardMaterial color="#181c24" roughness={0.88} />
            </mesh>
            <mesh position={[0, 1.72, 0.25]} castShadow>
              <boxGeometry args={[1.6, 0.08, 2.1]} />
              <meshStandardMaterial color="#1e293b" roughness={0.6} />
            </mesh>
          </>
        )}

        {/* ===================================================== */}
        {/* MODEL 4: SKY CRUISER (FLYING CAR)                     */}
        {/* ===================================================== */}
        {isFlyingModel && (
          <>
            <mesh geometry={flyingBodyGeometry} castShadow receiveShadow>
              <meshPhysicalMaterial
                color={carColor}
                roughness={0.18}
                metalness={0.62}
                clearcoat={0.95}
                clearcoatRoughness={0.1}
              />
            </mesh>
            <mesh geometry={flyingCanopyGeometry} castShadow>
              <meshStandardMaterial
                color="#0c192c"
                emissive="#0284c7"
                emissiveIntensity={0.22}
                roughness={0.08}
                metalness={0.85}
              />
            </mesh>

            {/* Underbelly Aero Skid */}
            <mesh position={[0, 0.3, 0]} castShadow>
              <boxGeometry args={[1.65, 0.14, 4.1]} />
              <meshStandardMaterial color="#0f172a" roughness={0.45} metalness={0.6} />
            </mesh>

            {/* Swept Side Aero Wings & Glowing Wingtip Energy Strips */}
            {[-1, 1].map((side) => (
              <group key={side} position={[side * 1.48, 0.56, 0.35]}>
                <mesh rotation={[0, side * -0.26, side * 0.08]} castShadow>
                  <boxGeometry args={[1.45, 0.08, 1.55]} />
                  <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.25} />
                </mesh>
                <mesh position={[side * 0.65, 0.04, 0.15]} rotation={[0, side * -0.26, side * 0.08]}>
                  <boxGeometry args={[0.1, 0.09, 1.4]} />
                  <meshStandardMaterial
                    color={side < 0 ? '#f43f5e' : '#10b981'}
                    emissive={side < 0 ? '#f43f5e' : '#10b981'}
                    emissiveIntensity={1.9}
                  />
                </mesh>
              </group>
            ))}

            {/* Twin Vertical Tail Stabilizers */}
            {[-0.78, 0.78].map((tx) => (
              <mesh key={tx} position={[tx, 1.05, 1.85]} rotation={[-0.25, 0, tx < 0 ? 0.18 : -0.18]} castShadow>
                <boxGeometry args={[0.09, 0.78, 0.75]} />
                <meshStandardMaterial color="#0f172a" metalness={0.65} roughness={0.25} />
              </mesh>
            ))}

            {/* Four VTOL Hover Thruster Pods */}
            {[
              [-1.42, 0.42, -1.35],
              [1.42, 0.42, -1.35],
              [-1.48, 0.45, 1.38],
              [1.48, 0.45, 1.38],
            ].map(([px, py, pz], idx) => (
              <group
                key={idx}
                ref={(el) => {
                  thrusterPodRefs.current[idx] = el;
                }}
                position={[px, py, pz]}
              >
                {/* Strut arm */}
                <mesh position={[px < 0 ? 0.32 : -0.32, 0.04, 0]}>
                  <boxGeometry args={[0.68, 0.1, 0.24]} />
                  <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.3} />
                </mesh>
                {/* Ducted fan shroud */}
                <mesh castShadow>
                  <cylinderGeometry args={[0.52, 0.56, 0.28, 18, 1, true]} />
                  <meshStandardMaterial
                    color="#0f172a"
                    metalness={0.75}
                    roughness={0.25}
                    side={THREE.DoubleSide}
                  />
                </mesh>
                {/* Glowing cyan repulsor ring */}
                <mesh position={[0, -0.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.42, 0.06, 8, 22]} />
                  <meshStandardMaterial
                    color="#67e8f9"
                    emissive="#06b6d4"
                    emissiveIntensity={2.5}
                  />
                </mesh>
                {/* Spinning inner turbine blades */}
                <group
                  ref={(el) => {
                    thrusterFanRefs.current[idx] = el;
                  }}
                >
                  <mesh>
                    <boxGeometry args={[0.88, 0.03, 0.14]} />
                    <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
                  </mesh>
                  <mesh>
                    <boxGeometry args={[0.14, 0.03, 0.88]} />
                    <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
                  </mesh>
                </group>
              </group>
            ))}

            {/* Rear Jet Nozzles */}
            {[-0.48, 0.48].map((nx) => (
              <mesh key={nx} position={[nx, 0.55, taillightZ + 0.04]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.22, 0.18, 0.25, 14]} />
                <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.2} />
              </mesh>
            ))}
          </>
        )}

        {/* Headlights (-Z front) */}
        <mesh position={[-headlightX, headlightY, headlightZ]}>
          <boxGeometry args={[0.36, 0.16, 0.08]} />
          <meshStandardMaterial
            ref={headlightLeftMatRef}
            color="#fef9c3"
            emissive="#fde047"
            emissiveIntensity={1.6}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[headlightX, headlightY, headlightZ]}>
          <boxGeometry args={[0.36, 0.16, 0.08]} />
          <meshStandardMaterial
            ref={headlightRightMatRef}
            color="#fef9c3"
            emissive="#fde047"
            emissiveIntensity={1.6}
            roughness={0.2}
          />
        </mesh>

        {/* Automatic Dusk/Night Forward Illumination & Beam Cones */}
        <pointLight
          ref={headSpotLightRef}
          position={[0, 1.6, -7.5]}
          color="#fef08a"
          intensity={0}
          distance={28}
          decay={1.6}
        />
        <mesh
          position={[-headlightX, headlightY - 0.18, headlightZ - 3.6]}
          rotation={[-Math.PI / 2 + 0.08, 0, 0]}
        >
          <coneGeometry args={[1.55, 7.4, 16, 1, true]} />
          <meshBasicMaterial
            ref={beamLeftMatRef}
            color="#fef08a"
            transparent
            opacity={0}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh
          position={[headlightX, headlightY - 0.18, headlightZ - 3.6]}
          rotation={[-Math.PI / 2 + 0.08, 0, 0]}
        >
          <coneGeometry args={[1.55, 7.4, 16, 1, true]} />
          <meshBasicMaterial
            ref={beamRightMatRef}
            color="#fef08a"
            transparent
            opacity={0}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Taillights / Brake lights (+Z rear) */}
        <mesh position={[-0.68, taillightY, taillightZ]}>
          <boxGeometry args={[0.38, 0.14, 0.08]} />
          <meshStandardMaterial
            ref={brakeLightMatRef}
            color="#ef4444"
            emissive="#ef4444"
            emissiveIntensity={1.0}
            roughness={0.25}
          />
        </mesh>
        <mesh position={[0.68, taillightY, taillightZ]}>
          <boxGeometry args={[0.38, 0.14, 0.08]} />
          <meshStandardMaterial
            ref={taillightRightMatRef}
            color="#ef4444"
            emissive="#ef4444"
            emissiveIntensity={1.0}
            roughness={0.25}
          />
        </mesh>

        {/* Rear Boost Flame Cones */}
        <mesh
          ref={flameLeftRef}
          position={[-0.48, isMonster ? 0.85 : isFlyingModel ? 0.55 : 0.28, taillightZ + 0.42]}
          rotation={[Math.PI / 2, 0, 0]}
          visible={false}
        >
          <coneGeometry args={[0.16, 0.8, 10]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.85} />
        </mesh>
        <mesh
          ref={flameRightRef}
          position={[0.48, isMonster ? 0.85 : isFlyingModel ? 0.55 : 0.28, taillightZ + 0.42]}
          rotation={[Math.PI / 2, 0, 0]}
          visible={false}
        >
          <coneGeometry args={[0.16, 0.8, 10]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.85} />
        </mesh>
      </group>

      {/* Four Wheels (hidden on Sky Cruiser which uses VTOL hover pods) */}
      {!isFlyingModel && (
        <>
          <group ref={frontLeftPivotRef} position={[-wheelX, wheelY, -wheelZ]}>
            {renderWheel(0, true)}
          </group>
          <group ref={frontRightPivotRef} position={[wheelX, wheelY, -wheelZ]}>
            {renderWheel(1, false)}
          </group>
          <group position={[-wheelX, wheelY, wheelZ]}>{renderWheel(2, true)}</group>
          <group position={[wheelX, wheelY, wheelZ]}>{renderWheel(3, false)}</group>
        </>
      )}
    </group>
  );
}
