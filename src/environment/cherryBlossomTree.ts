import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export interface CherryBlossomTreeGeometries {
  skeletonGeo: THREE.BufferGeometry;
  innerBoughsGeo: THREE.BufferGeometry;
  outerCrownGeo: THREE.BufferGeometry;
  petalGeo: THREE.BufferGeometry;
  fallenCarpetGeo: THREE.BufferGeometry;
  dispose: () => void;
}

export const TREE_FORK_HEIGHT = 1.35;

function seeded(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Ensures non-indexed BufferGeometry with position, normal, uv, and vertex color
 * so mergeGeometries merges cleanly.
 */
function preparePart(
  source: THREE.BufferGeometry,
  rShade = 1,
  gShade = 1,
  bShade = 1
): THREE.BufferGeometry {
  const geo = source.index ? source.toNonIndexed() : source.clone();
  source.dispose();

  if (!geo.attributes.normal) {
    geo.computeVertexNormals();
  }

  const pos = geo.attributes.position;
  if (!geo.attributes.uv) {
    const uvs = new Float32Array(pos.count * 2);
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  }

  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    colors[i * 3] = rShade;
    colors[i * 3 + 1] = gShade;
    colors[i * 3 + 2] = bShade;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geo;
}

function createLimbSegment(
  start: THREE.Vector3,
  end: THREE.Vector3,
  rTop: number,
  rBottom: number,
  radialSegments = 5
): THREE.BufferGeometry {
  const dir = new THREE.Vector3().subVectors(end, start);
  const len = Math.max(0.05, dir.length());
  const cyl = new THREE.CylinderGeometry(rTop, rBottom, len, radialSegments, 1);

  const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.clone().normalize()
  );
  const mat = new THREE.Matrix4().compose(mid, quat, new THREE.Vector3(1, 1, 1));
  cyl.applyMatrix4(mat);
  return cyl;
}

/**
 * Maps a PlaneGeometry's UVs into one quadrant of a 2x2 texture atlas.
 */
function setAtlasTileUV(geo: THREE.BufferGeometry, tileX: number, tileY: number) {
  const uv = geo.attributes.uv;
  const pad = 0.015;
  const uMin = tileX * 0.5 + pad;
  const vMin = tileY * 0.5 + pad;
  const span = 0.5 - pad * 2;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uMin + uv.getX(i) * span, vMin + uv.getY(i) * span);
  }
  uv.needsUpdate = true;
}

/**
 * Creates a crossed botanical blossom card cluster centered at (x, y, z)
 * relative to TREE_FORK_HEIGHT, with spherical lighting normals so cards
 * blend into a volumetric, airy flower cloud with no harsh plane creases.
 */
function createBlossomClusterUnit(
  x: number,
  y: number,
  z: number,
  width: number,
  height: number,
  yaw: number,
  pitch: number,
  roll: number,
  tileX: number,
  tileY: number,
  aoShade: number,
  warmShift: number,
  canopyCenter: THREE.Vector3,
  planeCount: 2 | 3 = 2
): THREE.BufferGeometry[] {
  const parts: THREE.BufferGeometry[] = [];
  const normVec = new THREE.Vector3();
  const upVec = new THREE.Vector3(0, 1, 0);

  for (let k = 0; k < planeCount; k++) {
    const plane = new THREE.PlaneGeometry(width, height);
    setAtlasTileUV(plane, (tileX + k) % 2, tileY);

    const kYaw = yaw + (k * Math.PI) / planeCount;
    const kPitch = pitch + (k === 1 ? 0.34 : k === 2 ? -0.3 : 0);
    const kRoll = roll + (k - 0.5) * 0.28;
    const quat = new THREE.Quaternion().setFromEuler(new THREE.Euler(kPitch, kYaw, kRoll));
    const mat = new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      quat,
      new THREE.Vector3(1, 1, 1)
    );
    plane.applyMatrix4(mat);

    // Subtle botanical color variation (warm rose inner vs bright crisp outer)
    const r = THREE.MathUtils.clamp(aoShade * (1 + warmShift * 0.04), 0.45, 1.08);
    const g = THREE.MathUtils.clamp(aoShade * (1 - warmShift * 0.04), 0.42, 1.06);
    const b = THREE.MathUtils.clamp(aoShade * (1 + warmShift * 0.02), 0.45, 1.08);

    const prepared = preparePart(plane, r, g, b);

    // Spherical foliage normal transfer for soft volumetric cloud shading
    const pos = prepared.attributes.position;
    const norm = prepared.attributes.normal;
    for (let v = 0; v < pos.count; v++) {
      normVec
        .set(pos.getX(v), pos.getY(v), pos.getZ(v))
        .sub(canopyCenter)
        .normalize()
        .lerp(upVec, 0.24)
        .normalize();
      norm.setXYZ(v, normVec.x, normVec.y, normVec.z);
    }
    norm.needsUpdate = true;

    parts.push(prepared);
  }

  return parts;
}

/**
 * Generates realistic dark cherry-tree bark texture with vertical grooves
 * and characteristic horizontal sakura lenticels.
 */
export function createCherryBarkTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = seeded(334455);

  ctx.fillStyle = '#261a17';
  ctx.fillRect(0, 0, size, size);

  // Vertical bark ridges
  for (let i = 0; i < 90; i++) {
    const x = rand() * size;
    const w = 1 + rand() * 3.5;
    const shade = 24 + Math.floor(rand() * 24);
    ctx.fillStyle = `rgb(${shade + 8}, ${shade}, ${shade - 2})`;
    ctx.fillRect(x, 0, w, size);
  }

  // Horizontal cherry bark lenticel bands
  for (let i = 0; i < 65; i++) {
    const y = rand() * size;
    const x = rand() * size;
    const len = 10 + rand() * 32;
    const h = 1 + rand() * 2.2;
    ctx.fillStyle = rand() > 0.45 ? 'rgba(72, 50, 44, 0.55)' : 'rgba(14, 9, 8, 0.65)';
    ctx.fillRect(x, y, len, h);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a 1024x1024 2x2 botanical atlas of dense, feathery 5-petal sakura
 * blossom sprigs with notched petals, deep floral throats, stamen filaments,
 * pink buds, and delicate twiglets.
 */
export function createSakuraClusterAtlasTexture(): THREE.CanvasTexture {
  const size = 1024;
  const half = size / 2;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  const rand = seeded(882211);

  const drawSakuraFlower = (
    cx: number,
    cy: number,
    radius: number,
    rot: number,
    brightness: number,
    tiltSquash: number
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.scale(1, tiltSquash);

    // 5 notched sakura petals
    for (let p = 0; p < 5; p++) {
      ctx.save();
      ctx.rotate((p * Math.PI * 2) / 5);

      const grad = ctx.createRadialGradient(
        0,
        -radius * 0.14,
        radius * 0.05,
        0,
        -radius * 0.58,
        radius * 1.05
      );
      const throat = Math.round(168 * brightness);
      const mid = Math.round(238 * brightness);
      const tip = Math.min(255, Math.round(255 * (brightness + 0.05)));

      grad.addColorStop(0, `rgb(${throat}, ${Math.round(throat * 0.82)}, ${Math.round(throat * 0.92)})`);
      grad.addColorStop(0.38, `rgb(${mid}, ${Math.round(mid * 0.92)}, ${Math.round(mid * 0.97)})`);
      grad.addColorStop(1, `rgb(${tip}, ${tip}, ${tip})`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(
        -radius * 0.44,
        -radius * 0.3,
        -radius * 0.48,
        -radius * 0.9,
        -radius * 0.13,
        -radius
      );
      ctx.lineTo(0, -radius * 0.8);
      ctx.lineTo(radius * 0.13, -radius);
      ctx.bezierCurveTo(
        radius * 0.48,
        -radius * 0.9,
        radius * 0.44,
        -radius * 0.3,
        0,
        0
      );
      ctx.closePath();
      ctx.fill();

      // Delicate central petal vein
      ctx.strokeStyle = `rgba(${throat}, ${Math.round(throat * 0.78)}, ${Math.round(throat * 0.9)}, 0.25)`;
      ctx.lineWidth = Math.max(0.8, radius * 0.04);
      ctx.beginPath();
      ctx.moveTo(0, -radius * 0.12);
      ctx.lineTo(0, -radius * 0.65);
      ctx.stroke();

      ctx.restore();
    }

    // Stamen ring & tiny anthers
    const stamenCount = 7;
    ctx.strokeStyle = `rgba(${Math.round(125 * brightness)}, ${Math.round(62 * brightness)}, ${Math.round(88 * brightness)}, 0.85)`;
    ctx.lineWidth = Math.max(0.8, radius * 0.04);
    for (let s = 0; s < stamenCount; s++) {
      const a = (s / stamenCount) * Math.PI * 2 + 0.2;
      const len = radius * (0.22 + (s % 2) * 0.08);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
      ctx.stroke();

      ctx.fillStyle = `rgba(${Math.round(145 * brightness)}, ${Math.round(82 * brightness)}, ${Math.round(92 * brightness)}, 0.9)`;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * len, Math.sin(a) * len, Math.max(1, radius * 0.055), 0, Math.PI * 2);
      ctx.fill();
    }

    // Deep flower center dot
    ctx.fillStyle = `rgb(${Math.round(115 * brightness)}, ${Math.round(52 * brightness)}, ${Math.round(78 * brightness)})`;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.11, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  const drawTile = (
    tileX: number,
    tileY: number,
    aspectX: number,
    aspectY: number,
    count: number,
    hasTwig: boolean
  ) => {
    const ox = tileX * half;
    const oy = tileY * half;
    const cx = ox + half * 0.5;
    const cy = oy + half * 0.5;

    ctx.save();
    ctx.beginPath();
    ctx.rect(ox + 2, oy + 2, half - 4, half - 4);
    ctx.clip();

    // Subtle dark twig stems peeking behind blossoms
    if (hasTwig) {
      ctx.strokeStyle = 'rgba(44, 26, 24, 0.88)';
      ctx.lineCap = 'round';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(cx - 125 * aspectX, cy + 75 * aspectY);
      ctx.quadraticCurveTo(cx - 20, cy + 10, cx + 110 * aspectX, cy - 55 * aspectY);
      ctx.stroke();

      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx - 18, cy + 8);
      ctx.quadraticCurveTo(cx - 45, cy - 65, cx - 95 * aspectX, cy - 115 * aspectY);
      ctx.stroke();
    }

    interface FlowerSpec {
      x: number;
      y: number;
      r: number;
      rot: number;
      bright: number;
      squash: number;
      dist: number;
    }

    const items: FlowerSpec[] = [];
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      const d = Math.pow(rand(), 0.72);
      const rx = d * 195 * aspectX;
      const ry = d * 195 * aspectY;
      const x = cx + Math.cos(a) * rx;
      const y = cy + Math.sin(a) * ry;
      const r = (19 + (1 - d) * 16 + rand() * 11) * 0.92;
      items.push({
        x,
        y,
        r,
        rot: rand() * Math.PI * 2,
        bright: 0.78 + (1 - d * 0.35) * 0.22,
        squash: 0.68 + rand() * 0.32,
        dist: d,
      });
    }

    // Back/deeper flowers first, crisp bright sunlit flowers on top
    items.sort((a, b) => b.dist - a.dist);
    for (const f of items) {
      drawSakuraFlower(f.x, f.y, f.r, f.rot, f.bright, f.squash);
    }

    // Feathery outer flower buds & petals breaking up the edge
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2 + rand() * 0.25;
      const d = 0.78 + rand() * 0.26;
      const bx = cx + Math.cos(a) * 198 * d * aspectX;
      const by = cy + Math.sin(a) * 198 * d * aspectY;
      drawSakuraFlower(bx, by, 12 + rand() * 9, rand() * Math.PI * 2, 0.92 + rand() * 0.08, 0.75);
    }

    ctx.restore();
  };

  // 4 Distinct Cluster Shapes in 2x2 Atlas
  drawTile(0, 0, 1.0, 0.92, 56, true); // Full broad branch-tip blossom cluster
  drawTile(1, 0, 0.96, 0.96, 62, false); // Dense fluffy crown cluster
  drawTile(0, 1, 1.05, 0.78, 52, true); // Wide cascading drooping bough cluster
  drawTile(1, 1, 0.88, 1.02, 54, true); // Airy rising outer twig cluster

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates a photo-accurate, multi-level V-forked cherry blossom tree with
 * zero solid blob meshes: 3 levels of dark crooked branches + 114 crossed
 * botanical sakura blossom cluster cards with spherical lighting normals.
 */
export function createCherryBlossomGeometries(): CherryBlossomTreeGeometries {
  const rand = seeded(918273);

  // 1. 3-Level Dark Crooked Cherry Tree Branching Skeleton (anchored at ground y = 0)
  const barkParts: THREE.BufferGeometry[] = [];

  // Grounded flared root collar + slightly leaning main trunk up to V-fork
  barkParts.push(
    preparePart(
      createLimbSegment(new THREE.Vector3(0, -0.22, 0), new THREE.Vector3(0.03, 0.72, 0.02), 0.22, 0.35, 7),
      0.92,
      0.92,
      0.92
    ),
    preparePart(
      createLimbSegment(new THREE.Vector3(0.03, 0.68, 0.02), new THREE.Vector3(0, TREE_FORK_HEIGHT, 0), 0.18, 0.22, 7),
      0.96,
      0.96,
      0.96
    )
  );

  const forkOrigin = new THREE.Vector3(0, TREE_FORK_HEIGHT - 0.06, 0);

  // Helper to spawn crooked limb -> secondary branches -> fine dark twigs + collect blossom anchor points
  interface BlossomAnchor {
    pos: THREE.Vector3;
    radius: number;
    ao: number;
    isOuter: boolean;
    droop: boolean;
  }
  const anchors: BlossomAnchor[] = [];

  const addRecursiveLimb = (
    p0: THREE.Vector3,
    p1: THREE.Vector3,
    p2: THREE.Vector3,
    rBase: number,
    subBranches: { t: number; yawOffset: number; len: number; rise: number; droop?: boolean }[]
  ) => {
    barkParts.push(
      preparePart(createLimbSegment(p0, p1, rBase * 0.74, rBase, 5), 0.95, 0.95, 0.95),
      preparePart(createLimbSegment(p1, p2, rBase * 0.34, rBase * 0.74, 5), 0.98, 0.98, 0.98)
    );

    // Blossom cluster near main limb tip
    anchors.push({
      pos: p2.clone().setY(p2.y - TREE_FORK_HEIGHT),
      radius: 0.98,
      ao: 0.78,
      isOuter: true,
      droop: p2.y < 2.3,
    });

    for (const sub of subBranches) {
      const origin = sub.t < 0.5 ? p0.clone().lerp(p1, sub.t * 2) : p1.clone().lerp(p2, (sub.t - 0.5) * 2);
      const baseYaw = Math.atan2(p2.z - p0.z, p2.x - p0.x) + sub.yawOffset;
      const midSub = new THREE.Vector3(
        origin.x + Math.cos(baseYaw) * sub.len * 0.55,
        origin.y + sub.rise * 0.6,
        origin.z + Math.sin(baseYaw) * sub.len * 0.55
      );
      const endSub = new THREE.Vector3(
        origin.x + Math.cos(baseYaw + (rand() - 0.5) * 0.25) * sub.len,
        origin.y + sub.rise,
        origin.z + Math.sin(baseYaw + (rand() - 0.5) * 0.25) * sub.len
      );

      const sr = rBase * 0.55;
      barkParts.push(
        preparePart(createLimbSegment(origin, midSub, sr * 0.65, sr, 4), 1, 1, 1),
        preparePart(createLimbSegment(midSub, endSub, sr * 0.24, sr * 0.65, 4), 1, 1, 1)
      );

      anchors.push({
        pos: midSub.clone().setY(midSub.y - TREE_FORK_HEIGHT),
        radius: 0.85,
        ao: 0.68,
        isOuter: false,
        droop: Boolean(sub.droop),
      });
      anchors.push({
        pos: endSub.clone().setY(endSub.y - TREE_FORK_HEIGHT),
        radius: 1.05,
        ao: 0.92,
        isOuter: true,
        droop: Boolean(sub.droop),
      });

      // Fine tertiary twigs off secondary branch
      for (let tw = -1; tw <= 1; tw += 2) {
        const twigYaw = baseYaw + tw * 0.55;
        const twigEnd = new THREE.Vector3(
          midSub.x + Math.cos(twigYaw) * sub.len * 0.62,
          midSub.y + sub.rise * 0.45 + (tw > 0 ? 0.25 : -0.1),
          midSub.z + Math.sin(twigYaw) * sub.len * 0.62
        );
        barkParts.push(
          preparePart(createLimbSegment(midSub, twigEnd, 0.015, sr * 0.42, 4), 1, 1, 1)
        );
        anchors.push({
          pos: twigEnd.clone().setY(twigEnd.y - TREE_FORK_HEIGHT),
          radius: 0.92,
          ao: 0.88,
          isOuter: true,
          droop: Boolean(sub.droop),
        });
      }
    }
  };

  // Signature Left-Sweeping Low Cascading Bough (from the V-fork, matching photo left side!)
  addRecursiveLimb(
    forkOrigin,
    new THREE.Vector3(-1.35, 1.95, 0.28),
    new THREE.Vector3(-3.05, 1.88, 0.48),
    0.135,
    [
      { t: 0.45, yawOffset: 0.45, len: 1.45, rise: 0.72 },
      { t: 0.55, yawOffset: -0.55, len: 1.55, rise: 0.48, droop: true },
      { t: 0.78, yawOffset: 0.25, len: 1.25, rise: 0.15, droop: true },
      { t: 0.82, yawOffset: -0.35, len: 1.15, rise: -0.18, droop: true },
    ]
  );

  // Main Central-Right Trunk Rising & Forking into Wide Crown (matching photo center & right!)
  const upperFork = new THREE.Vector3(0.28, 2.25, -0.08);
  barkParts.push(
    preparePart(createLimbSegment(forkOrigin, upperFork, 0.13, 0.165, 6), 0.96, 0.96, 0.96)
  );

  // Lower-Right Visible Sweeping Limb (matching photo lower-right exposed dark twigs!)
  addRecursiveLimb(
    upperFork,
    new THREE.Vector3(1.55, 2.48, 0.32),
    new THREE.Vector3(2.85, 2.52, 0.58),
    0.105,
    [
      { t: 0.38, yawOffset: 0.52, len: 1.35, rise: 0.45 },
      { t: 0.58, yawOffset: -0.48, len: 1.4, rise: 0.25, droop: true },
      { t: 0.82, yawOffset: 0.22, len: 1.05, rise: 0.12, droop: true },
    ]
  );

  // Central Crooked Leader Climbing Through Heart of Crown (visible in center of photo!)
  addRecursiveLimb(
    upperFork,
    new THREE.Vector3(0.05, 3.65, -0.12),
    new THREE.Vector3(0.32, 4.95, 0.08),
    0.105,
    [
      { t: 0.32, yawOffset: 2.35, len: 1.75, rise: 0.82 },
      { t: 0.48, yawOffset: -0.65, len: 1.65, rise: 0.95 },
      { t: 0.65, yawOffset: 1.15, len: 1.45, rise: 0.68 },
      { t: 0.8, yawOffset: -1.85, len: 1.35, rise: 0.55 },
    ]
  );

  // Upper-Left Broad Canopy Limb
  addRecursiveLimb(
    upperFork,
    new THREE.Vector3(-0.78, 3.35, -0.55),
    new THREE.Vector3(-2.15, 4.15, -1.15),
    0.10,
    [
      { t: 0.35, yawOffset: -0.55, len: 1.45, rise: 0.65 },
      { t: 0.58, yawOffset: 0.5, len: 1.4, rise: 0.55 },
      { t: 0.8, yawOffset: -0.2, len: 1.15, rise: 0.38 },
    ]
  );

  // Back-Right & Back-Left Depth Limbs (so tree is lush 360° around!)
  addRecursiveLimb(
    upperFork,
    new THREE.Vector3(1.15, 3.1, -1.15),
    new THREE.Vector3(2.25, 3.75, -2.05),
    0.095,
    [
      { t: 0.4, yawOffset: 0.55, len: 1.35, rise: 0.55 },
      { t: 0.65, yawOffset: -0.5, len: 1.35, rise: 0.42 },
      { t: 0.85, yawOffset: 0.15, len: 1.05, rise: 0.25 },
    ]
  );

  addRecursiveLimb(
    forkOrigin,
    new THREE.Vector3(-0.25, 2.35, 1.35),
    new THREE.Vector3(-0.45, 2.85, 2.55),
    0.095,
    [
      { t: 0.42, yawOffset: 0.52, len: 1.35, rise: 0.52 },
      { t: 0.68, yawOffset: -0.48, len: 1.25, rise: 0.35, droop: true },
    ]
  );

  const skeletonGeo = mergeGeometries(barkParts, false)!;
  barkParts.forEach((g) => g.dispose());
  skeletonGeo.computeBoundingSphere();

  // 2. Pure Layered Botanical Blossom Cards (NO solid spheres!)
  const innerParts: THREE.BufferGeometry[] = [];
  const outerParts: THREE.BufferGeometry[] = [];
  const canopyCenter = new THREE.Vector3(-0.15, 1.75, 0);

  anchors.forEach((a, idx) => {
    const distFromCenter = a.pos.distanceTo(canopyCenter);
    const heightBoost = THREE.MathUtils.clamp((a.pos.y + 0.4) / 3.8, 0, 1);
    const baseShade = THREE.MathUtils.clamp(
      0.58 + a.ao * 0.22 + heightBoost * 0.22 + (distFromCenter / 4.2) * 0.1,
      0.56,
      1.04
    );

    const cardW = (a.droop ? 1.55 : 1.38) * a.radius + rand() * 0.22;
    const cardH = (a.droop ? 1.22 : 1.32) * a.radius + rand() * 0.2;
    const tileX = (idx + (a.droop ? 0 : 1)) % 2;
    const tileY = a.droop ? 1 : idx % 2;

    const unit = createBlossomClusterUnit(
      a.pos.x + (rand() - 0.5) * 0.22,
      a.pos.y + (rand() - 0.5) * 0.16,
      a.pos.z + (rand() - 0.5) * 0.22,
      cardW,
      cardH,
      rand() * Math.PI * 2,
      (rand() - 0.5) * 0.45,
      (rand() - 0.5) * 0.35,
      tileX,
      tileY,
      baseShade,
      (rand() - 0.5) * 1.1,
      canopyCenter,
      2
    );

    if (a.isOuter) {
      outerParts.push(...unit);
    } else {
      innerParts.push(...unit);
    }
  });

  // Add feathery outer canopy crown halo & cascading perimeter sprigs for silhouette fullness
  const haloCount = 20;
  for (let i = 0; i < haloCount; i++) {
    const angle = (i / haloCount) * Math.PI * 2 + rand() * 0.2;
    const elev = 0.25 + (i % 3) * 0.32;
    const rad = 2.45 + (1 - elev) * 0.95 + rand() * 0.35;
    const hx = Math.cos(angle) * rad - 0.15;
    const hz = Math.sin(angle) * rad;
    const hy = 0.75 + elev * 2.55 + (Math.cos(angle) < -0.4 ? -0.35 : 0);

    outerParts.push(
      ...createBlossomClusterUnit(
        hx,
        hy,
        hz,
        1.55 + rand() * 0.35,
        1.35 + rand() * 0.3,
        angle + rand() * 0.5,
        (rand() - 0.5) * 0.4,
        (rand() - 0.5) * 0.35,
        i % 2,
        elev < 0.4 ? 1 : 0,
        0.92 + elev * 0.12,
        (rand() - 0.5) * 0.9,
        canopyCenter,
        2
      )
    );
  }

  // Top peak feathery dome sprigs
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const r = i === 0 ? 0.2 : 1.05;
    outerParts.push(
      ...createBlossomClusterUnit(
        Math.cos(a) * r,
        3.55 + (i === 0 ? 0.35 : 0),
        Math.sin(a) * r,
        1.6,
        1.4,
        a,
        (rand() - 0.5) * 0.45,
        (rand() - 0.5) * 0.3,
        i % 2,
        0,
        1.02,
        0.2,
        canopyCenter,
        2
      )
    );
  }

  const innerBoughsGeo = mergeGeometries(innerParts, false)!;
  innerParts.forEach((g) => g.dispose());
  innerBoughsGeo.computeBoundingSphere();

  const outerCrownGeo = mergeGeometries(outerParts, false)!;
  outerParts.forEach((g) => g.dispose());
  outerCrownGeo.computeBoundingSphere();

  // 3. Delicate Notched Sakura Petal Geometry for Drifting Petals
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, -0.14);
  petalShape.quadraticCurveTo(0.13, -0.02, 0.09, 0.12);
  petalShape.lineTo(0.02, 0.07);
  petalShape.lineTo(0, 0.11);
  petalShape.lineTo(-0.02, 0.07);
  petalShape.lineTo(-0.09, 0.12);
  petalShape.quadraticCurveTo(-0.13, -0.02, 0, -0.14);
  const petalGeo = new THREE.ShapeGeometry(petalShape, 3);
  petalGeo.computeVertexNormals();

  // 4. Flat Scattered Fallen Blossom Petal Patch Geometry for Ground Beneath Trees
  const fallenParts: THREE.BufferGeometry[] = [];
  for (let p = 0; p < 7; p++) {
    const pa = (p / 7) * Math.PI * 2 + rand() * 0.5;
    const pd = p === 0 ? 0 : 0.25 + rand() * 0.55;
    const g = petalGeo.clone();
    const s = 0.8 + rand() * 0.7;
    const q = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(-Math.PI / 2 + (rand() - 0.5) * 0.18, pa, 0)
    );
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(Math.cos(pa) * pd, 0.02 + p * 0.002, Math.sin(pa) * pd),
      q,
      new THREE.Vector3(s, s, s)
    );
    g.applyMatrix4(m);
    fallenParts.push(preparePart(g, 0.95, 0.95, 0.95));
  }
  const fallenCarpetGeo = mergeGeometries(fallenParts, false)!;
  fallenParts.forEach((g) => g.dispose());
  fallenCarpetGeo.computeBoundingSphere();

  return {
    skeletonGeo,
    innerBoughsGeo,
    outerCrownGeo,
    petalGeo,
    fallenCarpetGeo,
    dispose: () => {
      skeletonGeo.dispose();
      innerBoughsGeo.dispose();
      outerCrownGeo.dispose();
      petalGeo.dispose();
      fallenCarpetGeo.dispose();
    },
  };
}
