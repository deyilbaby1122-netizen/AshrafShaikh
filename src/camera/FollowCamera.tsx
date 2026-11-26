import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { getGroundHeight, WATER_LEVEL, WORLD_PROPS_DATA } from '../world/worldLayout';
import { VehicleState } from '../vehicle/vehiclePhysics';

interface FollowCameraProps {
  vehicleStateRef: React.RefObject<VehicleState>;
  targetDistance: number;
  resetSignal: number;
  isModalOpen: boolean;
}

const _desiredPos = new THREE.Vector3();
const _smoothedTarget = new THREE.Vector3(0, 1.5, 25);

export function FollowCamera({
  vehicleStateRef,
  targetDistance,
  resetSignal,
  isModalOpen,
}: FollowCameraProps) {
  const { camera, gl } = useThree();
  const orbitYawOffsetRef = useRef(0);
  const orbitPitchRef = useRef(0.36);
  const distanceRef = useRef(targetDistance);
  const isDraggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const manualOrbitIdleRef = useRef(0);

  useEffect(() => {
    distanceRef.current = targetDistance;
  }, [targetDistance]);

  useEffect(() => {
    orbitYawOffsetRef.current = 0;
    orbitPitchRef.current = 0.36;
    distanceRef.current = targetDistance;
  }, [resetSignal, targetDistance]);

  useEffect(() => {
    const dom = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      if (isModalOpen) return;
      isDraggingRef.current = true;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current || isModalOpen) return;
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };

      orbitYawOffsetRef.current -= dx * 0.0055;
      orbitPitchRef.current = THREE.MathUtils.clamp(
        orbitPitchRef.current + dy * 0.0045,
        0.14,
        1.12
      );
      manualOrbitIdleRef.current = 2.4;
    };

    const onPointerUp = () => {
      isDraggingRef.current = false;
    };

    const onWheel = (e: WheelEvent) => {
      if (isModalOpen) return;
      distanceRef.current = THREE.MathUtils.clamp(
        distanceRef.current + e.deltaY * 0.012,
        7.5,
        24
      );
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: true });

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
    };
  }, [gl, isModalOpen]);

  useFrame((_, delta) => {
    const state = vehicleStateRef.current;
    if (!state) return;

    const dt = Math.min(delta, 0.033);

    if (!isDraggingRef.current) {
      if (manualOrbitIdleRef.current > 0) {
        manualOrbitIdleRef.current = Math.max(0, manualOrbitIdleRef.current - dt);
      } else if (Math.abs(state.speed) > 1.8) {
        orbitYawOffsetRef.current = THREE.MathUtils.damp(orbitYawOffsetRef.current, 0, 2.8, dt);
      }
    }

    const effectiveYaw = state.yaw + orbitYawOffsetRef.current;
    const dist = distanceRef.current;
    const horizDist = Math.cos(orbitPitchRef.current) * dist;
    const heightOffset = Math.sin(orbitPitchRef.current) * dist + 1.5;

    let camX = state.x + Math.sin(effectiveYaw) * horizDist;
    let camZ = state.z + Math.cos(effectiveYaw) * horizDist;
    let camY = state.y + heightOffset;

    const groundBelowCam = Math.max(getGroundHeight(camX, camZ), WATER_LEVEL);
    camY = Math.max(camY, groundBelowCam + 1.65);

    for (const col of WORLD_PROPS_DATA.colliders) {
      if (col.type === 'box' && col.halfW > 2) {
        if (
          Math.abs(camX - col.x) < col.halfW + 1.2 &&
          Math.abs(camZ - col.z) < col.halfD + 1.2 &&
          camY < 6.5
        ) {
          camY = Math.max(camY, 7.0);
        }
      }
    }

    _desiredPos.set(camX, camY, camZ);
    camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredPos.x, 8.2, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredPos.y, 6.8, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredPos.z, 8.2, dt);

    const lookAheadX = state.x - Math.sin(state.yaw) * 2.5;
    const lookAheadZ = state.z - Math.cos(state.yaw) * 2.5;
    _smoothedTarget.x = THREE.MathUtils.damp(_smoothedTarget.x, lookAheadX, 11, dt);
    _smoothedTarget.y = THREE.MathUtils.damp(_smoothedTarget.y, state.y + 1.5, 8.5, dt);
    _smoothedTarget.z = THREE.MathUtils.damp(_smoothedTarget.z, lookAheadZ, 11, dt);
    camera.lookAt(_smoothedTarget);

    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = state.isBoosting ? 58 : 50 + Math.min(4, Math.abs(state.speed) * 0.14);
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 6.5, dt);
        camera.updateProjectionMatrix();
      }
    }
  });

  return null;
}
