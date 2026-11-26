import * as THREE from 'three';

export type DestinationId =
  | 'dev-home'
  | 'project-coffee'
  | 'project-gaming'
  | 'project-nextnova'
  | 'project-puraflow'
  | 'tech-park'
  | 'about-me'
  | 'contact-station';

export interface DestinationZone {
  id: DestinationId;
  name: string;
  shortLabel: string;
  areaTag: string;
  x: number;
  z: number;
  radius: number;
  color: string;
  spawnOffset: [number, number];
  spawnYaw: number;
}

export interface CircleCollider {
  type: 'circle';
  x: number;
  z: number;
  radius: number;
}

export interface BoxCollider {
  type: 'box';
  x: number;
  z: number;
  halfW: number;
  halfD: number;
  rotation?: number;
}

export type WorldCollider = CircleCollider | BoxCollider;

export const WATER_LEVEL = -2.1;
export const ISLAND_PLAYABLE_RADIUS = 165;

export const DESTINATIONS: DestinationZone[] = [
  {
    id: 'dev-home',
    name: 'Developer Home',
    shortLabel: 'Home',
    areaTag: 'Area 01',
    x: 0,
    z: 8,
    radius: 10.5,
    color: '#f59e0b',
    spawnOffset: [0, 8],
    spawnYaw: 0,
  },
  {
    id: 'project-coffee',
    name: 'Coffee Shop',
    shortLabel: 'Coffee',
    areaTag: 'Project 01',
    x: -48,
    z: 10,
    radius: 9.5,
    color: '#d97706',
    spawnOffset: [8.5, 0],
    spawnYaw: Math.PI / 2,
  },
  {
    id: 'project-gaming',
    name: 'Gaming Website',
    shortLabel: 'Gaming',
    areaTag: 'Project 02',
    x: -64,
    z: -24,
    radius: 9.5,
    color: '#38bdf8',
    spawnOffset: [8.5, 0],
    spawnYaw: Math.PI / 2,
  },
  {
    id: 'project-nextnova',
    name: 'NextNova',
    shortLabel: 'NextNova',
    areaTag: 'Project 03',
    x: -44,
    z: -48,
    radius: 9.5,
    color: '#10b981',
    spawnOffset: [0, 8.5],
    spawnYaw: 0,
  },
  {
    id: 'project-puraflow',
    name: 'PuraFlow',
    shortLabel: 'PuraFlow',
    areaTag: 'Project 04',
    x: -62,
    z: 28,
    radius: 9.5,
    color: '#06b6d4',
    spawnOffset: [8.5, 0],
    spawnYaw: Math.PI / 2,
  },
  {
    id: 'tech-park',
    name: 'Technology Park',
    shortLabel: 'Tech Park',
    areaTag: 'Area 03',
    x: 46,
    z: -34,
    radius: 13.5,
    color: '#6366f1',
    spawnOffset: [-7.5, 5],
    spawnYaw: -Math.PI * 0.65,
  },
  {
    id: 'about-me',
    name: 'About Me',
    shortLabel: 'About',
    areaTag: 'Area 04',
    x: 6,
    z: -62,
    radius: 10,
    color: '#ec4899',
    spawnOffset: [0, 8.5],
    spawnYaw: 0,
  },
  {
    id: 'contact-station',
    name: 'Contact Station',
    shortLabel: 'Contact',
    areaTag: 'Area 05',
    x: 56,
    z: 24,
    radius: 10.5,
    color: '#14b8a6',
    spawnOffset: [-8.5, 0],
    spawnYaw: -Math.PI / 2,
  },
];

export interface BridgeSpec {
  id: string;
  xCenter: number;
  zCenter: number;
  length: number;
  width: number;
  peakHeight: number;
}

export const BRIDGES: BridgeSpec[] = [
  {
    id: 'bridge-south',
    xCenter: -24,
    zCenter: 12,
    length: 22,
    width: 8.2,
    peakHeight: 1.35,
  },
  {
    id: 'bridge-north',
    xCenter: -24,
    zCenter: -38,
    length: 22,
    width: 8.2,
    peakHeight: 1.35,
  },
];

export interface RoadPathSpec {
  id: string;
  width: number;
  isDirt?: boolean;
  points: [number, number][];
}

export const ROAD_PATHS: RoadPathSpec[] = [
  {
    id: 'central-loop',
    width: 7.4,
    points: [
      [0, 32],
      [0, 18],
      [-6, 12],
      [-14, 12], // enters South Bridge
    ],
  },
  {
    id: 'central-east-north',
    width: 7.4,
    points: [
      [0, 18],
      [18, 22],
      [42, 24], // Contact Station
      [48, 4],
      [44, -18],
      [34, -34], // Tech Park approach
      [20, -48],
      [6, -50], // About Me
      [-14, -38], // enters North Bridge
    ],
  },
  {
    id: 'west-district-spine',
    width: 7.2,
    points: [
      [-34, 12], // exits South Bridge
      [-40, 10], // Coffee Shop
      [-52, -4],
      [-54, -22], // Gaming Website
      [-46, -38],
      [-34, -38], // connects to North Bridge
    ],
  },
  {
    id: 'nextnova-spur',
    width: 6.6,
    points: [
      [-46, -38],
      [-44, -44],
    ],
  },
  {
    id: 'puraflow-spur',
    width: 6.8,
    points: [
      [-42, 12],
      [-50, 22],
      [-56, 28],
    ],
  },
  {
    id: 'dirt-summit-trail',
    width: 4.8,
    isDirt: true,
    points: [
      [54, -42],
      [64, -52],
      [68, -68],
    ],
  },
  {
    id: 'dirt-cove-trail',
    width: 4.8,
    isDirt: true,
    points: [
      [-64, 34],
      [-68, 40],
      [-72, 48],
    ],
  },
];

export const ROAD_CURVES: {
  id: string;
  width: number;
  isDirt: boolean;
  curve: THREE.CatmullRomCurve3;
  samples2D: [number, number][];
}[] = ROAD_PATHS.map((road) => {
  const vecs = road.points.map(([x, z]) => new THREE.Vector3(x, 0, z));
  const curve = new THREE.CatmullRomCurve3(vecs, false, 'catmullrom', 0.4);
  const pts = curve.getPoints(36);
  return {
    id: road.id,
    width: road.width,
    isDirt: Boolean(road.isDirt),
    curve,
    samples2D: pts.map((p) => [p.x, p.z]),
  };
});

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function getBridgeElevation(x: number, z: number): number | null {
  for (const b of BRIDGES) {
    const dx = x - b.xCenter;
    const dz = Math.abs(z - b.zCenter);
    const halfLen = b.length * 0.5;
    if (Math.abs(dx) <= halfLen && dz <= b.width * 0.5) {
      const t = dx / halfLen;
      const arch = Math.cos((t * Math.PI) / 2);
      return 0.1 + arch * b.peakHeight;
    }
  }
  return null;
}

export function getTerrainMeshHeight(x: number, z: number): number {
  const angle = Math.atan2(z, x);
  const coastWobble =
    Math.sin(angle * 3 + 0.5) * 8 +
    Math.cos(angle * 5 - 0.8) * 5 +
    Math.sin(angle * 7) * 2.5;
  const effectiveRadius = 96 + coastWobble;
  const dist = Math.hypot(x, z);

  let h = 0.0;
  if (dist > effectiveRadius - 14) {
    const t = smoothstep(effectiveRadius - 14, effectiveRadius + 14, dist);
    h -= t * 6.5;
  }

  const lagoonCurveX = -24 + Math.sin(z * 0.045) * 4.2;
  const distToLagoon = Math.abs(x - lagoonCurveX);
  const lagoonMask = 1 - smoothstep(4.5, 13.0, distToLagoon);
  const lagoonZFade =
    (1 - smoothstep(46, 68, z)) * (1 - smoothstep(-66, -82, z));
  h -= lagoonMask * lagoonZFade * 4.4;

  const hills = [
    { cx: 74, cz: -70, r: 22, height: 6.2 },
    { cx: 86, cz: -38, r: 24, height: 11.5 },
    { cx: -84, cz: -54, r: 24, height: 12.0 },
    { cx: -86, cz: 10, r: 20, height: 9.0 },
    { cx: 36, cz: -84, r: 25, height: 13.0 },
    { cx: -12, cz: 78, r: 22, height: 7.5 },
    { cx: 76, cz: 58, r: 20, height: 7.0 },
  ];

  for (const hill of hills) {
    const d = Math.hypot(x - hill.cx, z - hill.cz);
    if (d < hill.r) {
      const falloff = Math.cos((d / hill.r) * (Math.PI / 2));
      h += falloff * falloff * hill.height;
    }
  }

  const wave = Math.sin(x * 0.08) * Math.cos(z * 0.08) * 0.3;
  h += wave;

  const flatPads: { x: number; z: number; r: number; targetY: number }[] = [
    { x: 0, z: 26, r: 12, targetY: 0 },
    ...DESTINATIONS.map((d) => ({ x: d.x, z: d.z, r: d.radius + 5, targetY: 0 })),
    { x: -72, z: 48, r: 10, targetY: 0.2 },
    { x: 68, z: -68, r: 9, targetY: 4.6 },
  ];

  for (const pad of flatPads) {
    const d = Math.hypot(x - pad.x, z - pad.z);
    if (d < pad.r) {
      const blend = 1 - smoothstep(pad.r * 0.52, pad.r, d);
      h = h * (1 - blend) + pad.targetY * blend;
    }
  }

  if (distToLagoon > 9) {
    for (const road of ROAD_CURVES) {
      if (road.isDirt) continue;
      let minDist = Infinity;
      for (const [sx, sz] of road.samples2D) {
        const d = Math.hypot(x - sx, z - sz);
        if (d < minDist) minDist = d;
      }
      if (minDist < road.width + 3.5) {
        const blend = 1 - smoothstep(road.width * 0.6, road.width + 3.5, minDist);
        h = h * (1 - blend) + 0 * blend;
      }
    }
  }

  return h;
}

export function getGroundHeight(x: number, z: number): number {
  const bridgeH = getBridgeElevation(x, z);
  const terrainH = getTerrainMeshHeight(x, z);
  if (bridgeH !== null) {
    return Math.max(bridgeH, terrainH);
  }
  return terrainH;
}

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export interface PropTransform {
  x: number;
  y: number;
  z: number;
  scale: number;
  rotation: number;
  variant: number;
}

export interface WorldPropsData {
  trees: PropTransform[];
  rocks: PropTransform[];
  streetlights: { x: number; y: number; z: number; rotation: number }[];
  cones: { x: number; y: number; z: number }[];
  colliders: WorldCollider[];
}

function isNearRoadOrPad(x: number, z: number, minPadDist = 11, minRoadDist = 6.2): boolean {
  if (Math.hypot(x - 0, z - 26) < 10) return true;
  for (const d of DESTINATIONS) {
    if (Math.hypot(x - d.x, z - d.z) < d.radius + minPadDist - 7) return true;
  }
  for (const b of BRIDGES) {
    if (Math.abs(x - b.xCenter) < b.length * 0.65 && Math.abs(z - b.zCenter) < b.width + 4) {
      return true;
    }
  }
  for (const road of ROAD_CURVES) {
    for (const [sx, sz] of road.samples2D) {
      if (Math.hypot(x - sx, z - sz) < road.width * 0.5 + minRoadDist) return true;
    }
  }
  return false;
}

export function generateWorldPropsData(): WorldPropsData {
  const rand = seededRandom(42026);
  const trees: PropTransform[] = [];
  const rocks: PropTransform[] = [];
  const streetlights: { x: number; y: number; z: number; rotation: number }[] = [];
  const colliders: WorldCollider[] = [];

  colliders.push(
    { type: 'box', x: 0, z: 4, halfW: 6.2, halfD: 4.5 },
    { type: 'box', x: -50, z: 10, halfW: 5.0, halfD: 4.2 },
    { type: 'box', x: -66, z: -24, halfW: 5.2, halfD: 4.5 },
    { type: 'box', x: -44, z: -51, halfW: 4.8, halfD: 4.2 },
    { type: 'box', x: -66, z: 28, halfW: 4.8, halfD: 4.2 },
    { type: 'circle', x: 46, z: -34, radius: 3.4 },
    { type: 'circle', x: 6, z: -64, radius: 5.5 },
    { type: 'box', x: 58, z: 24, halfW: 4.5, halfD: 4.5 }
  );

  for (const b of BRIDGES) {
    colliders.push(
      { type: 'box', x: b.xCenter, z: b.zCenter - b.width * 0.5 - 0.5, halfW: b.length * 0.48, halfD: 0.45 },
      { type: 'box', x: b.xCenter, z: b.zCenter + b.width * 0.5 + 0.5, halfW: b.length * 0.48, halfD: 0.45 }
    );
  }

  let attempts = 0;
  while (trees.length < 135 && attempts < 1400) {
    attempts++;
    const angle = rand() * Math.PI * 2;
    const rad = 16 + rand() * 76;
    const x = Math.cos(angle) * rad;
    const z = Math.sin(angle) * rad;
    const y = getTerrainMeshHeight(x, z);
    if (y < 0.05 || y > 7.5) continue;
    if (isNearRoadOrPad(x, z, 11, 5.5)) continue;
    if (trees.some((t) => Math.hypot(t.x - x, t.z - z) < 4.5)) continue;

    const scale = 0.8 + rand() * 0.65;
    trees.push({
      x,
      y,
      z,
      scale,
      rotation: rand() * Math.PI * 2,
      variant: Math.floor(rand() * 3),
    });
    colliders.push({ type: 'circle', x, z, radius: 0.9 * scale });
  }

  attempts = 0;
  while (rocks.length < 75 && attempts < 1000) {
    attempts++;
    const angle = rand() * Math.PI * 2;
    const rad = 20 + rand() * 82;
    const x = Math.cos(angle) * rad;
    const z = Math.sin(angle) * rad;
    const y = getTerrainMeshHeight(x, z);
    if (y < -1.4) continue;
    if (isNearRoadOrPad(x, z, 10, 4.8)) continue;
    if (trees.some((t) => Math.hypot(t.x - x, t.z - z) < 3.0)) continue;

    const scale = 0.7 + rand() * 1.1;
    rocks.push({
      x,
      y,
      z,
      scale,
      rotation: rand() * Math.PI * 2,
      variant: Math.floor(rand() * 2),
    });
    if (scale > 0.9) {
      colliders.push({ type: 'circle', x, z, radius: 1.1 * scale });
    }
  }

  for (const road of ROAD_CURVES) {
    if (road.isDirt) continue;
    const pts = road.curve.getPoints(14);
    for (let i = 2; i < pts.length - 1; i += 3) {
      const p = pts[i];
      const next = pts[Math.min(pts.length - 1, i + 1)];
      const tangent = new THREE.Vector3().subVectors(next, p).normalize();
      const normal = new THREE.Vector3(-tangent.z, 0, tangent.x);
      const side = i % 2 === 0 ? 1 : -1;
      const offset = road.width * 0.5 + 1.3;
      const lx = p.x + normal.x * side * offset;
      const lz = p.z + normal.z * side * offset;
      if (getBridgeElevation(lx, lz) !== null) continue;
      const ly = getTerrainMeshHeight(lx, lz);
      if (ly < -0.5) continue;
      if (DESTINATIONS.some((d) => Math.hypot(lx - d.x, lz - d.z) < d.radius + 1.5)) continue;
      const rot = Math.atan2(-normal.x * side, -normal.z * side);
      streetlights.push({ x: lx, y: ly, z: lz, rotation: rot });
    }
  }

  const cones = [
    { x: 7.5, z: 22 },
    { x: 8.5, z: 24.5 },
    { x: 7.0, z: 27 },
    { x: -13, z: 6.5 },
    { x: -13, z: 17.5 },
    { x: -35, z: 6.5 },
    { x: -35, z: 17.5 },
    { x: 32, z: -26 },
    { x: 34, z: -24 },
  ].map((c) => ({ x: c.x, y: getGroundHeight(c.x, c.z), z: c.z }));

  return { trees, rocks, streetlights, cones, colliders };
}

export const WORLD_PROPS_DATA = generateWorldPropsData();
