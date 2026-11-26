export type GraphicsQuality = 'high' | 'balanced' | 'low';
export type TimeMode = 'auto' | 'day' | 'night';
export type CarModelId = 'monster' | 'flying' | 'coupe' | 'supercar' | 'suv';
export type MusicTrackId = 'lofi' | 'synthwave' | 'ambient';

export interface MusicTrackSpec {
  id: MusicTrackId;
  name: string;
  subtitle: string;
}

export const MUSIC_TRACKS: MusicTrackSpec[] = [
  {
    id: 'lofi',
    name: 'Island Lo-Fi',
    subtitle: 'Warm electric chords & mellow groove',
  },
  {
    id: 'synthwave',
    name: 'Sunset Synthwave',
    subtitle: 'Dreamy analog pads & cruising bassline',
  },
  {
    id: 'ambient',
    name: 'Starlight Ambient',
    subtitle: 'Spacious floating pads & soft chimes',
  },
];

export interface CarModelSpec {
  id: CarModelId;
  name: string;
  tagline: string;
  topSpeedMult: number;
  turnMult: number;
}

export const CAR_MODELS: CarModelSpec[] = [
  {
    id: 'monster',
    name: 'Monster Truck',
    tagline: 'Lifted suspension, massive tires & amphibious cruiser',
    topSpeedMult: 1.06,
    turnMult: 1.0,
  },
  {
    id: 'flying',
    name: 'Sky Cruiser (Flying Car)',
    tagline: 'VTOL hover car with aero wings — press Q / F to fly up & down',
    topSpeedMult: 1.24,
    turnMult: 1.08,
  },
  {
    id: 'coupe',
    name: 'Rally Coupe',
    tagline: 'Balanced handling & agile cornering',
    topSpeedMult: 1.02,
    turnMult: 1.05,
  },
  {
    id: 'supercar',
    name: 'Aero Supercar',
    tagline: 'Low-slung chassis with higher top speed',
    topSpeedMult: 1.16,
    turnMult: 1.1,
  },
  {
    id: 'suv',
    name: 'Trail 4x4',
    tagline: 'Rugged island explorer with roof lightbar',
    topSpeedMult: 0.96,
    turnMult: 0.96,
  },
];

export const CAR_COLORS: { name: string; hex: string }[] = [
  { name: 'Sunset Amber', hex: '#f59e0b' },
  { name: 'Electric Cyan', hex: '#06b6d4' },
  { name: 'Emerald Mint', hex: '#10b981' },
  { name: 'Crimson Red', hex: '#ef4444' },
  { name: 'Royal Cobalt', hex: '#3b82f6' },
  { name: 'Pearl Silver', hex: '#e2e8f0' },
];

export interface AppSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  musicTrack: MusicTrackId;
  musicVolume: number;
  graphicsQuality: GraphicsQuality;
  cameraDistance: number;
  showControlsHint: boolean;
  timeMode: TimeMode;
  carModel: CarModelId;
  carColor: string;
}

export const DEFAULT_SETTINGS: AppSettings = {
  soundEnabled: true,
  musicEnabled: true,
  musicTrack: 'lofi',
  musicVolume: 0.5,
  graphicsQuality: 'high',
  cameraDistance: 13.5,
  showControlsHint: true,
  timeMode: 'auto',
  carModel: 'monster',
  carColor: '#f59e0b',
};

export const isSoftwareWebGL = (() => {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
})();
