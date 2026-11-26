export interface VehicleInputState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  brake: boolean;
  boost: boolean;
  flyUp: boolean;
  flyDown: boolean;
  // Analog mobile joystick values (-1 to 1)
  joyX: number;
  joyY: number;
  // Touch buttons
  touchAccelerate: boolean;
  touchBrake: boolean;
  touchBoost: boolean;
  touchFlyUp: boolean;
  touchFlyDown: boolean;
}

export const vehicleInput: VehicleInputState = {
  forward: false,
  backward: false,
  left: false,
  right: false,
  brake: false,
  boost: false,
  flyUp: false,
  flyDown: false,
  joyX: 0,
  joyY: 0,
  touchAccelerate: false,
  touchBrake: false,
  touchBoost: false,
  touchFlyUp: false,
  touchFlyDown: false,
};

export function resetVehicleInputs() {
  vehicleInput.forward = false;
  vehicleInput.backward = false;
  vehicleInput.left = false;
  vehicleInput.right = false;
  vehicleInput.brake = false;
  vehicleInput.boost = false;
  vehicleInput.flyUp = false;
  vehicleInput.flyDown = false;
  vehicleInput.joyX = 0;
  vehicleInput.joyY = 0;
  vehicleInput.touchAccelerate = false;
  vehicleInput.touchBrake = false;
  vehicleInput.touchBoost = false;
  vehicleInput.touchFlyUp = false;
  vehicleInput.touchFlyDown = false;
}
