import * as THREE from "three";
import { seeded } from "@/lib/utils";

/**
 * Procedural particle "forms". Every form returns exactly `n` xyz positions, so the single
 * particle cloud can morph between any two of them by interpolating index to index.
 * All randomness is seeded, so the scene is identical on every load.
 */

export type FormName =
  | "halo"
  | "orbits"
  | "helix"
  | "gear"
  | "cards"
  | "knot"
  | "constellation"
  | "tiers"
  | "ball"
  | "cube"
  | "star"
  | "plane"
  | "point"
  | "portrait";

/**
 * Orbit rings (Euler x/y/z tilt). Nearly-flat ellipses so that, around the hero portrait,
 * each ring crosses in front of the chest and passes behind the head.
 */
export const ORBITS = [
  { radius: 1.85, tilt: [1.2, 0, 0.32] as const, nodes: 4, speed: 0.22 },
  { radius: 2.2, tilt: [1.32, 0, -0.48] as const, nodes: 5, speed: -0.16 },
];

/**
 * Stipple portrait: importance-samples `n` points from a photo, weighted by darkness, so the
 * particle cloud draws the face the way an engraver would. Deterministic (seeded).
 */
export function buildPortraitForm(pixels: Uint8ClampedArray, width: number, height: number, n: number): Float32Array {
  const rand = seeded(23);
  const count = width * height;
  const lum = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    lum[i] = (0.299 * pixels[i * 4] + 0.587 * pixels[i * 4 + 1] + 0.114 * pixels[i * 4 + 2]) / 255;
  }
  // Weight = capped tone (so the dark suit doesn't swallow every dot) + Sobel edges (features).
  const cumulative = new Float32Array(count);
  const darkness = new Float32Array(count);
  let total = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const at = (dx: number, dy: number) =>
        lum[Math.min(height - 1, Math.max(0, y + dy)) * width + Math.min(width - 1, Math.max(0, x + dx))];
      const gx = at(1, -1) + 2 * at(1, 0) + at(1, 1) - at(-1, -1) - 2 * at(-1, 0) - at(-1, 1);
      const gy = at(-1, 1) + 2 * at(0, 1) + at(1, 1) - at(-1, -1) - 2 * at(0, -1) - at(1, -1);
      const edge = Math.min(1, Math.hypot(gx, gy) / 1.6);
      const dark = Math.max(0, (1 - lum[i] - 0.05) / 0.95);
      darkness[i] = dark;
      const background = lum[i] > 0.94 ? 0 : 1;
      total += background * (0.38 * Math.pow(Math.min(dark, 0.62), 1.1) + 1.5 * edge * edge);
      cumulative[i] = total;
    }
  }
  const out = new Float32Array(n * 3);
  const tall = 3.7;
  const wide = tall * (width / height);
  for (let k = 0; k < n; k++) {
    const r = rand() * total;
    let lo = 0;
    let hi = cumulative.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cumulative[mid] < r) lo = mid + 1;
      else hi = mid;
    }
    const x = (lo % width) + rand();
    const y = Math.floor(lo / width) + rand();
    out[k * 3] = (x / width - 0.5) * wide;
    out[k * 3 + 1] = (0.5 - y / height) * tall;
    out[k * 3 + 2] = (darkness[lo] - 0.5) * 0.24;
  }
  return out;
}

export const SKILL_CLUSTER_COUNT = 6;
export const CLUSTER_RADIUS = 1.85;

export function clusterCenter(index: number, out = new THREE.Vector3()) {
  const angle = (index / SKILL_CLUSTER_COUNT) * Math.PI * 2 + Math.PI / 2;
  return out.set(Math.cos(angle) * CLUSTER_RADIUS, Math.sin(angle) * CLUSTER_RADIUS * 0.82, Math.sin(angle * 2) * 0.35);
}

type Rand = () => number;

function gaussian(rand: Rand) {
  const u = Math.max(rand(), 1e-6);
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/** Area-weighted surface sampling of a geometry, with an optional rejection filter. */
function sampleSurface(
  geometry: THREE.BufferGeometry,
  count: number,
  rand: Rand,
  filter?: (x: number, y: number, z: number) => boolean,
): number[] {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  const p = g.getAttribute("position").array as ArrayLike<number>;
  const triangles = p.length / 9;
  const cumulative = new Float32Array(triangles);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const ab = new THREE.Vector3();
  const ac = new THREE.Vector3();
  let total = 0;
  for (let i = 0; i < triangles; i++) {
    a.fromArray(p, i * 9);
    b.fromArray(p, i * 9 + 3);
    c.fromArray(p, i * 9 + 6);
    total += ab.subVectors(b, a).cross(ac.subVectors(c, a)).length() / 2;
    cumulative[i] = total;
  }
  const out: number[] = [];
  let guard = 0;
  while (out.length < count * 3 && guard++ < count * 60) {
    const r = rand() * total;
    let lo = 0;
    let hi = triangles - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cumulative[mid] < r) lo = mid + 1;
      else hi = mid;
    }
    let u = rand();
    let v = rand();
    if (u + v > 1) {
      u = 1 - u;
      v = 1 - v;
    }
    a.fromArray(p, lo * 9);
    b.fromArray(p, lo * 9 + 3);
    c.fromArray(p, lo * 9 + 6);
    const x = a.x + (b.x - a.x) * u + (c.x - a.x) * v;
    const y = a.y + (b.y - a.y) * u + (c.y - a.y) * v;
    const z = a.z + (b.z - a.z) * u + (c.z - a.z) * v;
    if (filter && !filter(x, y, z)) continue;
    out.push(x, y, z);
  }
  if (g !== geometry) g.dispose();
  return out;
}

/** Pads or trims to exactly n points (padding repeats earlier points with tiny jitter). */
function fit(points: number[], n: number, rand: Rand): Float32Array {
  const out = new Float32Array(n * 3);
  const available = Math.max(1, Math.floor(points.length / 3));
  for (let i = 0; i < n; i++) {
    const j = i < available ? i : Math.floor(rand() * available);
    const jitter = i < available ? 0 : 0.015;
    out[i * 3] = points[j * 3] + (rand() - 0.5) * jitter;
    out[i * 3 + 1] = points[j * 3 + 1] + (rand() - 0.5) * jitter;
    out[i * 3 + 2] = points[j * 3 + 2] + (rand() - 0.5) * jitter;
  }
  return out;
}

/** Shuffles point order so the morph between forms feels organic rather than sliced. */
function shuffled(points: number[], rand: Rand): number[] {
  const count = points.length / 3;
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    for (let k = 0; k < 3; k++) {
      const t = points[i * 3 + k];
      points[i * 3 + k] = points[j * 3 + k];
      points[j * 3 + k] = t;
    }
  }
  return points;
}

function ringPoint(radius: number, tilt: readonly [number, number, number], angle: number, out: THREE.Vector3) {
  out.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
  out.applyEuler(new THREE.Euler(tilt[0], tilt[1], tilt[2]));
  return out;
}

/** Forms generated procedurally; "portrait" is built from the photo at runtime instead. */
export type ProceduralForm = Exclude<FormName, "portrait">;

const builders: Record<ProceduralForm, (n: number, rand: Rand) => number[]> = {
  halo(n, rand) {
    // A shell around the hero emblem that keeps clear of the core (no dots in front of it).
    const pts: number[] = [];
    while (pts.length < n * 3) {
      const u = rand() * 2 - 1;
      const t = rand() * Math.PI * 2;
      const r = 2.3 + Math.pow(rand(), 0.9) * 1.3;
      const w = Math.sqrt(1 - u * u);
      const x = w * Math.cos(t) * r;
      const y = u * r;
      const z = w * Math.sin(t) * r;
      if (z > -0.4 && Math.hypot(x, y) < 1.6) continue;
      pts.push(x, y, z);
    }
    return pts;
  },

  orbits(n, rand) {
    const pts: number[] = [];
    const v = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      const orbit = ORBITS[i % ORBITS.length];
      ringPoint(orbit.radius * 1.12, orbit.tilt, rand() * Math.PI * 2, v);
      pts.push(v.x + gaussian(rand) * 0.035, v.y + gaussian(rand) * 0.035, v.z + gaussian(rand) * 0.035);
    }
    return pts;
  },

  helix(n, rand) {
    const pts: number[] = [];
    const turns = 3.2;
    for (let i = 0; i < n; i++) {
      const t = rand();
      const y = (t - 0.5) * 4.6;
      const angle = t * turns * Math.PI * 2;
      const rung = rand() < 0.18;
      if (rung) {
        const step = Math.round(t * 26) / 26;
        const a = step * turns * Math.PI * 2;
        const mix = rand() * 2 - 1;
        pts.push(Math.cos(a) * 0.85 * mix, (step - 0.5) * 4.6, Math.sin(a) * 0.85 * mix);
      } else {
        const strand = rand() < 0.5 ? 0 : Math.PI;
        const r = 0.85 + gaussian(rand) * 0.04;
        pts.push(Math.cos(angle + strand) * r, y + gaussian(rand) * 0.03, Math.sin(angle + strand) * r);
      }
    }
    return pts;
  },

  gear(n, rand) {
    const shape = new THREE.Shape();
    const teeth = 10;
    const outer = 1.45;
    const root = 1.18;
    for (let i = 0; i < teeth; i++) {
      const a0 = (i / teeth) * Math.PI * 2;
      const step = (Math.PI * 2) / teeth;
      const pts = [
        [root, a0],
        [outer, a0 + step * 0.18],
        [outer, a0 + step * 0.48],
        [root, a0 + step * 0.66],
      ];
      pts.forEach(([r, a], k) => {
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i === 0 && k === 0) shape.moveTo(x, y);
        else shape.lineTo(x, y);
      });
    }
    shape.closePath();
    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.45, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.4, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 1, curveSegments: 24 });
    geometry.translate(0, 0, -0.2);
    const gear = sampleSurface(geometry, Math.round(n * 0.82), rand);
    geometry.dispose();
    // Evidence ledger: four short rows beside the part, half "verified" (solid), half dashed.
    const ledger: number[] = [];
    const rows = n - gear.length / 3;
    for (let i = 0; i < rows; i++) {
      const row = i % 4;
      const dashed = row % 2 === 1;
      let x = 1.75 + rand() * 1.1;
      if (dashed && Math.floor((x - 1.75) / 0.14) % 2 === 1) x -= 0.07;
      ledger.push(x, 0.75 - row * 0.5 + gaussian(rand) * 0.012, gaussian(rand) * 0.02);
    }
    return gear.concat(ledger).map((value, i) => (i % 3 === 0 ? value - 0.55 : value));
  },

  cards(n, rand) {
    const pts: number[] = [];
    const cards = [
      { x: 0.55, y: 0.95, z: -0.35 },
      { x: 0.85, y: 0.0, z: 0.0 },
      { x: 0.55, y: -0.95, z: 0.35 },
    ];
    const cardShare = Math.round(n * 0.76);
    for (let i = 0; i < cardShare; i++) {
      const card = cards[i % 3];
      const onEdge = rand() < 0.45;
      let px = (rand() - 0.5) * 1.9;
      let py = (rand() - 0.5) * 0.72;
      if (onEdge) {
        if (rand() < 0.5) px = rand() < 0.5 ? -0.95 : 0.95;
        else py = rand() < 0.5 ? -0.36 : 0.36;
      } else if (rand() < 0.6) {
        // Text lines inside each card.
        const line = Math.floor(rand() * 3);
        py = 0.18 - line * 0.18;
        px = -0.75 + rand() * (line === 2 ? 0.9 : 1.45);
      }
      pts.push(card.x + px, card.y + py, card.z + gaussian(rand) * 0.01);
    }
    // Threads tracing a claim (left) to each source card; the lowest one is broken (unverified).
    const origin = new THREE.Vector3(-1.9, 0, 0.2);
    const curves = cards.map(
      (card) =>
        new THREE.QuadraticBezierCurve3(
          origin,
          new THREE.Vector3(-0.9, card.y * 0.4, 0.3),
          new THREE.Vector3(card.x - 0.95, card.y, card.z),
        ),
    );
    const v = new THREE.Vector3();
    while (pts.length < n * 3) {
      const index = Math.floor(rand() * 3);
      let t = rand();
      if (index === 2 && Math.floor(t * 12) % 2 === 1) t = Math.max(0, t - 1 / 12);
      curves[index].getPoint(t, v);
      pts.push(v.x, v.y, v.z);
    }
    return pts.map((value, i) => (i % 3 === 0 ? value + 0.15 : value));
  },

  knot(n, rand) {
    const geometry = new THREE.TorusKnotGeometry(1.15, 0.3, 260, 20, 2, 3);
    const pts = sampleSurface(geometry, n, rand);
    geometry.dispose();
    return pts;
  },

  constellation(n, rand) {
    const pts: number[] = new Array(n * 3);
    const center = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      const cluster = i % SKILL_CLUSTER_COUNT;
      clusterCenter(cluster, center);
      const link = rand() < 0.16;
      if (link) {
        // Spokes back to the core, so clusters read as one connected toolkit.
        const t = rand();
        pts[i * 3] = center.x * t;
        pts[i * 3 + 1] = center.y * t;
        pts[i * 3 + 2] = center.z * t;
      } else {
        const spread = 0.3;
        pts[i * 3] = center.x + gaussian(rand) * spread;
        pts[i * 3 + 1] = center.y + gaussian(rand) * spread;
        pts[i * 3 + 2] = center.z + gaussian(rand) * spread;
      }
    }
    return pts;
  },

  tiers(n, rand) {
    const pts: number[] = [];
    const tiers = [
      { y: 1.05, r: 1.0 },
      { y: 0, r: 1.35 },
      { y: -1.05, r: 1.7 },
    ];
    for (let i = 0; i < n; i++) {
      const tier = tiers[i % 3];
      const a = rand() * Math.PI * 2;
      const r = tier.r + gaussian(rand) * 0.03;
      pts.push(Math.cos(a) * r, tier.y + gaussian(rand) * 0.02, Math.sin(a) * r);
    }
    return pts;
  },

  ball(n, rand) {
    const pts: number[] = [];
    const seam = Math.round(n * 0.16);
    for (let i = 0; i < n - seam; i++) {
      const u = rand() * 2 - 1;
      const t = rand() * Math.PI * 2;
      const w = Math.sqrt(1 - u * u);
      pts.push(w * Math.cos(t) * 1.4, u * 1.4, w * Math.sin(t) * 1.4);
    }
    // Ball seams.
    for (let i = 0; i < seam; i++) {
      const a = rand() * Math.PI * 2;
      const which = i % 2;
      const r = 1.42;
      if (which === 0) pts.push(Math.cos(a) * r, Math.sin(a) * r, 0);
      else pts.push(0, Math.sin(a) * r, Math.cos(a) * r);
    }
    return pts;
  },

  cube(n, rand) {
    const size = 2.2;
    const half = size / 2;
    const cell = size / 3;
    const geometry = new THREE.BoxGeometry(size, size, size, 3, 3, 3);
    const inCell = (q: number) => {
      const f = ((q + half) / cell) % 1;
      return f > 0.1 && f < 0.9;
    };
    const pts = sampleSurface(geometry, n, rand, (x, y, z) =>
      [x, y, z].every((q) => Math.abs(Math.abs(q) - half) < 1e-4 || inCell(q)),
    );
    geometry.dispose();
    return pts;
  },

  star(n, rand) {
    const shape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
      const r = i % 2 ? 0.62 : 1.55;
      if (i === 0) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.38, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.06, bevelSegments: 1 });
    geometry.translate(0, -0.1, -0.19);
    const pts = sampleSurface(geometry, n, rand);
    geometry.dispose();
    return pts;
  },

  plane(n, rand) {
    // A folded paper plane: two wings and a keel.
    const nose = [1.8, 0.05, 0];
    const spine = [-1.4, 0.15, 0];
    const left = [-1.5, 0.3, 1.25];
    const right = [-1.5, 0.3, -1.25];
    const keel = [-1.35, -0.55, 0];
    const vertices = [...nose, ...spine, ...left, ...nose, ...right, ...spine, ...nose, ...spine, ...keel];
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
    // Tip the plane toward the camera so both wings read instead of an edge-on sliver.
    geometry.rotateX(0.95);
    geometry.rotateZ(0.32);
    geometry.rotateY(-0.35);
    const pts = sampleSurface(geometry, n, rand);
    geometry.dispose();
    return pts;
  },

  point(n, rand) {
    const pts: number[] = [];
    for (let i = 0; i < n; i++) {
      const u = rand() * 2 - 1;
      const t = rand() * Math.PI * 2;
      const r = 0.42 + Math.abs(gaussian(rand)) * 0.22;
      const w = Math.sqrt(1 - u * u);
      pts.push(w * Math.cos(t) * r, u * r, w * Math.sin(t) * r);
    }
    return pts;
  },
};

/** Forms whose point order must stay aligned with particle index (cluster membership). */
const ORDERED: ProceduralForm[] = ["constellation", "tiers", "orbits"];

/** Forms whose raw build is off-centre horizontally; re-centred so desktop fitting is symmetric. */
const RECENTRE: ProceduralForm[] = ["gear", "cards"];

function recentreX(points: number[]): number[] {
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < points.length; i += 3) {
    min = Math.min(min, points[i]);
    max = Math.max(max, points[i]);
  }
  const shift = (min + max) / 2;
  for (let i = 0; i < points.length; i += 3) points[i] -= shift;
  return points;
}

export function buildForm(name: ProceduralForm, n: number): Float32Array {
  const rand = seeded(name.split("").reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7));
  const built = builders[name](n, rand);
  const raw = RECENTRE.includes(name) ? recentreX(built) : built;
  return fit(ORDERED.includes(name) ? raw : shuffled(raw, rand), n, rand);
}
