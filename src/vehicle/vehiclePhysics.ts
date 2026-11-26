import * as THREE from 'three';
import { soundEngine } from '../audio/soundEngine';
import { CAR_MODELS, CarModelId } from '../settings/settingsTypes';
import {
  getGroundHeight,
  ISLAND_PLAYABLE_RADIUS,
  WATER_LEVEL,
  WORLD_PROPS_DATA,
} from '../world/worldLayout';
import { vehicleInput } from './vehicleControls';

export interface VehicleState {
  x: number;
  y: number;
  z: number;
  vy: number;
  altitude: number;
  yaw: number;
  speed: number;
  steerAngle: number;
  smoothSteerInput: number;
  wheelSpin: number;
  pitch: number;
  roll: number;
  suspensionOffset: number;
  boostEnergy: number;
  isBoosting: boolean;
  isBraking: boolean;
  isOnWater: boolean;
  isFlying: boolean;
  collisionCooldown: number;
}

export const INITIAL_VEHICLE_STATE: VehicleState = {
  x: 0,
  y: 0,
  z: 28,
  vy: 0,
  altitude: 0,
  yaw: 0,
  speed: 0,
  steerAngle: 0,
  smoothSteerInput: 0,
  wheelSpin: 0,
  pitch: 0,
  roll: 0,
  suspensionOffset: 0,
  boostEnergy: 100,
  isBoosting: false,
  isBraking: false,
  isOnWater: false,
  isFlying: false,
  collisionCooldown: 0,
};

const CAR_RADIUS = 1.75;
const BASE_MAX_SPEED = 29;
const BASE_BOOST_MAX_SPEED = 42;
const REVERSE_MAX_SPEED = -13;
const ACCEL = 26;
const BOOST_ACCEL = 44;
const BRAKE_DECEL = 38;
const COAST_DRAG = 7.2;
const TURN_SPEED = 2.35;
const MAX_FLIGHT_ALTITUDE = 48;

export function createVehicleState(): VehicleState {
  return { ...INITIAL_VEHICLE_STATE };
}

export function resetVehicleState(state: VehicleState, x = 0, z = 28, yaw = 0) {
  state.x = x;
  state.z = z;
  state.y = Math.max(getGroundHeight(x, z), WATER_LEVEL - 0.12);
  state.vy = 0;
  state.altitude = 0;
  state.yaw = yaw;
  state.speed = 0;
  state.steerAngle = 0;
  state.smoothSteerInput = 0;
  state.pitch = 0;
  state.roll = 0;
  state.suspensionOffset = 0;
  state.boostEnergy = 100;
  state.isBoosting = false;
  state.isBraking = false;
  state.isOnWater = false;
  state.isFlying = false;
  state.collisionCooldown = 0;
}

export function stepVehiclePhysics(
  state: VehicleState,
  dt: number,
  elapsedTime: number,
  carModel: CarModelId = 'monster'
) {
  const clampedDt = Math.min(dt, 0.033);
  const spec = CAR_MODELS.find((m) => m.id === carModel) ?? CAR_MODELS[0];
  const isFlyingCar = carModel === 'flying';

  if (state.collisionCooldown > 0) {
    state.collisionCooldown = Math.max(0, state.collisionCooldown - clampedDt);
  }

  let throttleInput = 0;
  if (vehicleInput.forward || vehicleInput.touchAccelerate) throttleInput += 1;
  if (vehicleInput.backward) throttleInput -= 1;
  if (
    Math.abs(vehicleInput.joyY) > 0.12 &&
    !vehicleInput.touchAccelerate &&
    !vehicleInput.touchBrake
  ) {
    throttleInput = THREE.MathUtils.clamp(-vehicleInput.joyY, -1, 1);
  }

  let rawSteerInput = 0;
  if (vehicleInput.left) rawSteerInput += 1;
  if (vehicleInput.right) rawSteerInput -= 1;
  if (Math.abs(vehicleInput.joyX) > 0.08) {
    rawSteerInput = THREE.MathUtils.clamp(-vehicleInput.joyX, -1, 1);
  }

  // Ultra-smooth steering ramp
  state.smoothSteerInput = THREE.MathUtils.damp(
    state.smoothSteerInput,
    rawSteerInput,
    9.5,
    clampedDt
  );

  const handbrake = vehicleInput.brake || vehicleInput.touchBrake;
  const wantsBoost =
    (vehicleInput.boost || vehicleInput.touchBoost) &&
    state.boostEnergy > 4 &&
    throttleInput >= 0;

  state.isBoosting = wantsBoost && (throttleInput > 0 || Math.abs(state.speed) > 2);
  state.isBraking = handbrake || (throttleInput < 0 && state.speed > 0.8);

  if (state.isBoosting) {
    state.boostEnergy = Math.max(0, state.boostEnergy - 25 * clampedDt);
  } else {
    state.boostEnergy = Math.min(100, state.boostEnergy + 16 * clampedDt);
  }

  const waterSpeedFactor = state.isOnWater && !state.isFlying ? 0.88 : 1.0;
  const maxSpd = BASE_MAX_SPEED * spec.topSpeedMult * waterSpeedFactor;
  const boostSpd = BASE_BOOST_MAX_SPEED * spec.topSpeedMult * waterSpeedFactor;
  const topSpeed = state.isBoosting ? boostSpd : maxSpd;

  if (handbrake) {
    state.speed = THREE.MathUtils.damp(state.speed, 0, 5.2, clampedDt);
    if (Math.abs(state.speed) < 0.2) state.speed = 0;
  } else if (throttleInput > 0.05) {
    const accelRate = state.isBoosting ? BOOST_ACCEL : ACCEL;
    const target = throttleInput * topSpeed;
    const rate =
      Math.abs(target - state.speed) < 6
        ? 3.6
        : accelRate / Math.max(12, topSpeed * 0.52);
    state.speed = THREE.MathUtils.damp(state.speed, target, rate * 1.45, clampedDt);
  } else if (throttleInput < -0.05) {
    if (state.speed > 0.5) {
      state.speed = Math.max(0, state.speed - BRAKE_DECEL * Math.abs(throttleInput) * clampedDt);
    } else {
      state.speed = THREE.MathUtils.damp(
        state.speed,
        REVERSE_MAX_SPEED * Math.abs(throttleInput),
        3.2,
        clampedDt
      );
    }
  } else {
    state.speed = THREE.MathUtils.damp(state.speed, 0, COAST_DRAG * 0.24, clampedDt);
    if (Math.abs(state.speed) < 0.12) state.speed = 0;
  }

  const targetSteer = state.smoothSteerInput * 0.48;
  state.steerAngle = THREE.MathUtils.damp(state.steerAngle, targetSteer, 13, clampedDt);

  const absSpeed = Math.abs(state.speed);
  // Flying cars can pivot gently even while hovering in mid-air
  const speedFactor = state.isFlying
    ? Math.max(0.55, THREE.MathUtils.clamp(absSpeed / 5.0, 0, 1))
    : THREE.MathUtils.clamp(absSpeed / 5.0, 0, 1);
  const highSpeedStability = 1 - THREE.MathUtils.clamp((absSpeed - 22) / 36, 0, 0.26);
  const reverseSign = state.speed >= -0.1 ? 1 : -1;
  state.yaw +=
    state.smoothSteerInput *
    TURN_SPEED *
    spec.turnMult *
    speedFactor *
    highSpeedStability *
    reverseSign *
    clampedDt;

  const forwardX = -Math.sin(state.yaw);
  const forwardZ = -Math.cos(state.yaw);
  let nextX = state.x + forwardX * state.speed * clampedDt;
  let nextZ = state.z + forwardZ * state.speed * clampedDt;

  // Obstacle collisions only apply near ground/building height; soar right over when flying high!
  let hitObstacle = false;
  if (!isFlyingCar || state.y < 7.8) {
    for (const col of WORLD_PROPS_DATA.colliders) {
      if (col.type === 'circle') {
        const dx = nextX - col.x;
        const dz = nextZ - col.z;
        const minDist = col.radius + CAR_RADIUS;
        const distSq = dx * dx + dz * dz;
        if (distSq < minDist * minDist && distSq > 0.00001) {
          const dist = Math.sqrt(distSq);
          const nx = dx / dist;
          const nz = dz / dist;
          nextX = col.x + nx * minDist;
          nextZ = col.z + nz * minDist;
          hitObstacle = true;
        }
      } else {
        const minX = col.x - col.halfW - CAR_RADIUS;
        const maxX = col.x + col.halfW + CAR_RADIUS;
        const minZ = col.z - col.halfD - CAR_RADIUS;
        const maxZ = col.z + col.halfD + CAR_RADIUS;
        if (nextX > minX && nextX < maxX && nextZ > minZ && nextZ < maxZ) {
          const overlapLeft = nextX - minX;
          const overlapRight = maxX - nextX;
          const overlapTop = nextZ - minZ;
          const overlapBottom = maxZ - nextZ;
          const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);
          if (minOverlap === overlapLeft) nextX = minX;
          else if (minOverlap === overlapRight) nextX = maxX;
          else if (minOverlap === overlapTop) nextZ = minZ;
          else nextZ = maxZ;
          hitObstacle = true;
        }
      }
    }
  }

  // Smooth ocean outer boundary clamp
  const distFromCenter = Math.hypot(nextX, nextZ);
  if (distFromCenter > ISLAND_PLAYABLE_RADIUS) {
    const scale = ISLAND_PLAYABLE_RADIUS / distFromCenter;
    nextX *= scale;
    nextZ *= scale;
    state.speed *= 0.6;
  }

  if (hitObstacle) {
    if (Math.abs(state.speed) > 5 && state.collisionCooldown === 0) {
      soundEngine.playCollision(Math.abs(state.speed) / maxSpd);
      state.collisionCooldown = 0.28;
    }
    state.speed *= 0.72;
  }

  state.x = nextX;
  state.z = nextZ;

  // Surface elevation (land or water)
  const rawGroundH = getGroundHeight(state.x, state.z);
  const inWater = rawGroundH < WATER_LEVEL - 0.05;
  const surfaceY = inWater ? WATER_LEVEL - 0.14 : rawGroundH;

  if (isFlyingCar) {
    // VTOL Flight Mode: hover 1.2m above surface by default; climb with Q, descend with F
    const wantsUp = vehicleInput.flyUp || vehicleInput.touchFlyUp;
    const wantsDown = vehicleInput.flyDown || vehicleInput.touchFlyDown;

    let targetVy = 0;
    if (wantsUp) targetVy = 15;
    else if (wantsDown) targetVy = -14;

    state.vy = THREE.MathUtils.damp(state.vy, targetVy, 6.5, clampedDt);
    state.altitude = THREE.MathUtils.clamp(
      state.altitude + state.vy * clampedDt,
      1.15,
      MAX_FLIGHT_ALTITUDE
    );

    // Gentle hover breathing
    const hoverFloat = Math.sin(elapsedTime * 2.5) * 0.14;
    const desiredY = surfaceY + state.altitude + hoverFloat;

    state.y = THREE.MathUtils.damp(state.y, desiredY, 7.5, clampedDt);
    state.isFlying = state.altitude > 1.8 || wantsUp;
    state.isOnWater = inWater && state.altitude < 2.2;

    const climbPitch = THREE.MathUtils.clamp(state.vy * 0.022, -0.28, 0.32);
    const accelPitch = state.isBraking ? -0.05 : throttleInput > 0 ? 0.045 : 0;
    const bankRoll = state.smoothSteerInput * (0.14 + (absSpeed / maxSpd) * 0.22);

    state.pitch = THREE.MathUtils.damp(state.pitch, climbPitch + accelPitch, 7.5, clampedDt);
    state.roll = THREE.MathUtils.damp(state.roll, bankRoll, 7.5, clampedDt);
    state.suspensionOffset = THREE.MathUtils.damp(state.suspensionOffset, 0, 8, clampedDt);
  } else {
    // Ground & Amphibious Water Driving
    state.altitude = THREE.MathUtils.damp(state.altitude, 0, 8, clampedDt);
    state.vy = 0;
    state.isFlying = false;
    state.isOnWater = inWater;

    const waveBob = inWater
      ? Math.sin(elapsedTime * 2.8 + state.x * 0.25) * 0.055 +
        Math.cos(elapsedTime * 2.1 + state.z * 0.2) * 0.04
      : 0;
    const targetSurfaceY = inWater ? WATER_LEVEL - 0.14 + waveBob : rawGroundH;

    const prevY = state.y;
    state.y = THREE.MathUtils.damp(state.y, targetSurfaceY, inWater ? 8.5 : 13, clampedDt);

    let slopePitch = 0;
    let slopeRoll = 0;
    if (inWater) {
      slopePitch = Math.sin(elapsedTime * 2.4) * 0.025;
      slopeRoll = Math.cos(elapsedTime * 2.0) * 0.025;
    } else {
      const sampleAhead = Math.max(
        getGroundHeight(state.x + forwardX * 1.9, state.z + forwardZ * 1.9),
        WATER_LEVEL - 0.14
      );
      const sampleBehind = Math.max(
        getGroundHeight(state.x - forwardX * 1.9, state.z - forwardZ * 1.9),
        WATER_LEVEL - 0.14
      );
      slopePitch = Math.atan2(sampleAhead - sampleBehind, 3.8);

      const rightX = Math.cos(state.yaw);
      const rightZ = -Math.sin(state.yaw);
      const sampleRight = Math.max(
        getGroundHeight(state.x + rightX * 1.3, state.z + rightZ * 1.3),
        WATER_LEVEL - 0.14
      );
      const sampleLeft = Math.max(
        getGroundHeight(state.x - rightX * 1.3, state.z - rightZ * 1.3),
        WATER_LEVEL - 0.14
      );
      slopeRoll = Math.atan2(sampleLeft - sampleRight, 2.6);
    }

    const accelPitch = state.isBraking ? -0.042 : throttleInput > 0 ? 0.032 : 0;
    const cornerRoll = state.smoothSteerInput * (state.speed / maxSpd) * 0.08;

    state.pitch = THREE.MathUtils.damp(state.pitch, slopePitch + accelPitch, 8.5, clampedDt);
    state.roll = THREE.MathUtils.damp(state.roll, slopeRoll + cornerRoll, 8.5, clampedDt);

    const verticalBump = (targetSurfaceY - prevY) * 0.16;
    state.suspensionOffset = THREE.MathUtils.damp(
      state.suspensionOffset,
      THREE.MathUtils.clamp(verticalBump, -0.09, 0.09),
      9,
      clampedDt
    );
  }

  const wheelRadius = carModel === 'monster' ? 0.76 : carModel === 'suv' ? 0.5 : 0.44;
  state.wheelSpin += (state.speed * clampedDt) / wheelRadius;
}
