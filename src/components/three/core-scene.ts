import * as THREE from "three";
import type { ProjectSlug } from "@/data/portfolio";
import type { SceneSection, SceneState } from "@/lib/scene-store";
import { seeded } from "@/lib/utils";
import {
  buildForm,
  buildPortraitForm,
  clusterCenter,
  ORBITS,
  SKILL_CLUSTER_COUNT,
  type FormName,
  type ProceduralForm,
} from "./forms";

/**
 * The whole Intelligence Core as one imperative object:
 *  - the hero emblem: a lime disc with a modest faceted core in front of it and orbit rings
 *    that pass in front of and behind the core (depth-tested),
 *  - a particle cloud that morphs between forms, including a stipple portrait (About).
 * React only mounts `root` and calls `update` per frame; nothing here touches React state.
 */

/** Photo used only to compute the About stipple portrait (never shown as an image). */
const PORTRAIT_PHOTO = "/images/arpit-portrait.jpg";

/** Hero emblem geometry (world units, before scaling). Mirrored by emblem-poster.tsx. */
export const EMBLEM = { discRadius: 1.32, ringRadius: 1.52, core: 0.6 };

type Layout = {
  x: number;
  y: number;
  scale: number;
  /** Particle opacity. */
  opacity: number;
  /** Small core scale and its offset inside the composition. */
  core: number;
  coreX: number;
  coreY: number;
  orbit: number;
  /** Lime disc + outline ring (hero emblem). */
  emblem: number;
};

const HIDDEN = { core: 0, coreX: 0, coreY: 0, orbit: 0, emblem: 0 };
const HERO = { core: EMBLEM.core, coreX: 0, coreY: 0, orbit: 1, emblem: 1 };

/** x / y are fractions of the visible viewport (world units at z = 0). */
const DESKTOP: Record<SceneSection, Layout> = {
  hero: { x: 0.205, y: 0, scale: 0.92, opacity: 0.42, ...HERO },
  about: { x: 0.25, y: -0.02, scale: 0.98, opacity: 1, ...HIDDEN },
  experience: { x: 0.27, y: 0, scale: 0.95, opacity: 0.95, ...HIDDEN },
  work: { x: 0.26, y: 0, scale: 1, opacity: 1, ...HIDDEN },
  toolkit: { x: 0.26, y: 0, scale: 1, opacity: 1, ...HIDDEN },
  education: { x: 0.27, y: 0, scale: 0.95, opacity: 0.95, ...HIDDEN },
  beyond: { x: 0.26, y: 0, scale: 0.95, opacity: 1, ...HIDDEN },
  contact: { x: 0.26, y: 0, scale: 1, opacity: 1, core: 0.32, coreX: 0, coreY: 0, orbit: 0.5, emblem: 0 },
};

/**
 * Phones and tablets: the 3D only appears where the layout reserves a slot for it. Sections with
 * a DOM [data-stage] (hero, About, Toolkit, Beyond code) get the form attached to that stage;
 * text-only sections fade the scene out completely so nothing ever sits behind the copy.
 */
const COMPACT: Record<SceneSection, Layout> = {
  hero: { x: 0, y: 0.215, scale: 0.6, opacity: 0.5, ...HERO },
  about: { x: 0.3, y: 0.34, scale: 0.34, opacity: 0, ...HIDDEN },
  experience: { x: 0.3, y: 0.34, scale: 0.32, opacity: 0, ...HIDDEN },
  work: { x: 0.3, y: 0.34, scale: 0.32, opacity: 0, ...HIDDEN },
  toolkit: { x: 0.3, y: 0.34, scale: 0.32, opacity: 0, ...HIDDEN },
  education: { x: 0.3, y: 0.34, scale: 0.32, opacity: 0, ...HIDDEN },
  beyond: { x: 0.3, y: 0.34, scale: 0.34, opacity: 0, ...HIDDEN },
  contact: { x: 0.3, y: 0.34, scale: 0.4, opacity: 0, ...HIDDEN },
};

/**
 * Width and height of each form in its own units (rotation and sway included), used on desktop
 * to fit the form inside the free stage beside the text column.
 */
const DIMS: Record<FormName, readonly [number, number]> = {
  halo: [4.9, 3.6], // hero emblem: rings 4.4 wide, disc 2.64 tall (+ ring tilt)
  orbits: [4.9, 3.4],
  portrait: [3.0, 3.8],
  helix: [2.0, 4.7],
  gear: [4.5, 3.1],
  cards: [3.9, 2.8],
  knot: [3.7, 3.7],
  constellation: [5.0, 4.3],
  tiers: [3.6, 3.4],
  ball: [3.0, 3.0],
  cube: [3.3, 3.3],
  star: [3.3, 3.2],
  plane: [3.8, 2.7],
  point: [2.7, 2.0],
};

/** Approximate on-screen height of each form (world units), used to fit a DOM stage. */
const EXTENT: Partial<Record<FormName, number>> = {
  halo: 4.4,
  portrait: 3.9,
  constellation: 4.9,
  ball: 3.2,
  cube: 3.6,
  star: 3.3,
  plane: 3.9,
};

const PROJECT_FORMS: Record<ProjectSlug, FormName> = {
  partproof: "gear",
  sanad: "cards",
  "kosa-ki-kala": "knot",
};

/** Forms meant to be read face-on sway gently instead of turning all the way round. */
const SWAY: FormName[] = ["gear", "cards", "plane", "star", "constellation", "portrait"];

const PROCEDURAL: ProceduralForm[] = ["halo", "orbits", "helix", "gear", "cards", "knot", "constellation", "tiers", "ball", "cube", "star", "plane", "point"];

export function resolveForm(state: Pick<SceneState, "section" | "project" | "beyond">, hasPortrait: boolean): FormName {
  switch (state.section) {
    case "hero":
      return "halo";
    case "about":
      return hasPortrait ? "portrait" : "orbits";
    case "experience":
      return "helix";
    case "work":
      return PROJECT_FORMS[state.project];
    case "toolkit":
      return "constellation";
    case "education":
      return "tiers";
    case "beyond":
      return state.beyond;
    case "contact":
      return "point";
  }
}

const PALETTE = {
  light: {
    particle: "#2a2d33",
    accent: "#86c400",
    gold: "#b07a1e",
    face: "#f1f1ea",
    edge: "#111214",
    edgeOpacity: 0.35,
    ring: "#111214",
    ringOpacity: 0.38,
    node: "#5a5e66",
    glow: "#86c400",
    disc: "#d2ff3d",
    particleOpacity: 0.72,
    ambient: 2.1,
    key: 5,
    keyColor: "#ffffff",
    rim: "#5b4bf0",
    metalness: 0.04,
    roughness: 0.75,
  },
  dark: {
    particle: "#b8bbc2",
    accent: "#c6f432",
    gold: "#e3b65c",
    face: "#16181d",
    edge: "#c6f432",
    edgeOpacity: 0.55,
    ring: "#e8e6e1",
    ringOpacity: 0.42,
    node: "#8f949c",
    glow: "#c6f432",
    disc: "#c6f432",
    particleOpacity: 0.85,
    ambient: 0.6,
    key: 2.2,
    keyColor: "#c6f432",
    rim: "#8b7cff",
    metalness: 0.65,
    roughness: 0.32,
  },
} as const;

const particleVertex = /* glsl */ `
  attribute float aSize;
  attribute float aAccent;
  attribute float aGroup;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uActiveGroup;
  uniform float uTime;
  varying float vAccent;
  varying float vHighlight;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float hl = (uActiveGroup >= 0.0 && abs(aGroup - uActiveGroup) < 0.5) ? 1.0 : 0.0;
    vHighlight = hl;
    vAccent = aAccent;
    float twinkle = 0.86 + 0.14 * sin(uTime * 1.4 + aSize * 47.0);
    gl_PointSize = uSize * aSize * uPixelRatio * twinkle * (1.0 + hl * 0.8) * (10.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

const particleFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uAccent;
  uniform float uOpacity;
  uniform float uDim;
  varying float vAccent;
  varying float vHighlight;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float alpha = smoothstep(0.5, 0.16, d);
    vec3 color = mix(uColor, uAccent, max(vAccent, vHighlight));
    float dim = (uDim > 0.5 && vHighlight < 0.5) ? 0.32 : 1.0;
    gl_FragColor = vec4(color, alpha * uOpacity * dim);
    #include <colorspace_fragment>
  }
`;

const damp = (current: number, target: number, rate: number, dt: number) =>
  current + (target - current) * (1 - Math.exp(-rate * dt));

export type FrameInput = {
  state: Readonly<SceneState>;
  delta: number;
  time: number;
  viewport: { width: number; height: number };
  size: { width: number; height: number };
  pixelRatio: number;
  pointer: { x: number; y: number };
};

export class CoreScene {
  readonly root = new THREE.Group();
  private readonly anchor = new THREE.Group();
  private readonly spinner = new THREE.Group();
  private readonly core = new THREE.Group();
  private readonly coreInner: THREE.Mesh;
  private readonly orbitRig = new THREE.Group();
  private readonly spinGroups: THREE.Group[] = [];
  private readonly links: THREE.LineSegments;
  private readonly emblemGroup = new THREE.Group();
  private readonly ambient = new THREE.AmbientLight(0xffffff, 0.6);
  private readonly key = new THREE.PointLight(0xffffff, 1.2, 20);
  private readonly rim = new THREE.PointLight(0xffffff, 1.6, 20);

  private readonly n: number;
  private readonly forms = new Map<FormName, Float32Array>();
  private readonly speeds: Float32Array;
  private readonly particles: THREE.BufferGeometry;
  private readonly particleMaterial: THREE.ShaderMaterial;
  private readonly discMaterial = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false });
  private readonly discRingMaterial = new THREE.LineBasicMaterial({ transparent: true });
  private readonly faceMaterial = new THREE.MeshStandardMaterial({ flatShading: true });
  private readonly edgeMaterial = new THREE.LineBasicMaterial({ transparent: true });
  private readonly glowMaterial = new THREE.MeshBasicMaterial();
  private readonly ringMaterial = new THREE.LineBasicMaterial({ transparent: true });
  private readonly nodeMaterial = new THREE.MeshBasicMaterial();
  private readonly linkMaterial = new THREE.LineBasicMaterial({ transparent: true, opacity: 0 });
  private readonly disposables: { dispose: () => void }[] = [];

  private theme: "light" | "dark" | null = null;
  private started = false;
  /** Clock time of the first frame; drives the hero emblem's entrance. */
  private introStart = -1;
  private disposed = false;
  private readonly live = { x: 0, y: 0, scale: 1, opacity: 0, core: 0, coreX: 0, coreY: 0, orbit: 0, emblem: 0, accentMix: 0, links: 0 };
  private readonly accentA = new THREE.Color();
  private readonly accentB = new THREE.Color();

  /** `onAsset` fires when the photo texture or the stipple form finishes loading. */
  constructor(particleCount: number, private readonly onAsset?: () => void) {
    this.n = particleCount;
    for (const name of PROCEDURAL) this.forms.set(name, buildForm(name, particleCount));

    // Particles.
    this.particles = new THREE.BufferGeometry();
    const start = this.forms.get("halo")!.slice();
    for (let i = 0; i < start.length; i++) start[i] *= 0.05; // bloom outward on first frames
    this.particles.setAttribute("position", new THREE.BufferAttribute(start, 3));
    const rand = seeded(42);
    const sizes = new Float32Array(particleCount);
    const accents = new Float32Array(particleCount);
    const groups = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      sizes[i] = 0.55 + rand() * 0.9;
      accents[i] = rand() < 0.12 ? 1 : 0;
      groups[i] = i % SKILL_CLUSTER_COUNT;
    }
    this.particles.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    this.particles.setAttribute("aAccent", new THREE.BufferAttribute(accents, 1));
    this.particles.setAttribute("aGroup", new THREE.BufferAttribute(groups, 1));
    const speedRand = seeded(7);
    this.speeds = Float32Array.from({ length: particleCount }, () => 0.55 + speedRand() * 0.65);

    this.particleMaterial = new THREE.ShaderMaterial({
      vertexShader: particleVertex,
      fragmentShader: particleFragment,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uSize: { value: 2.2 },
        uPixelRatio: { value: 1 },
        uActiveGroup: { value: -1 },
        uTime: { value: 0 },
        uColor: { value: new THREE.Color() },
        uAccent: { value: new THREE.Color() },
        uOpacity: { value: 0 },
        uDim: { value: 0 },
      },
    });
    const points = new THREE.Points(this.particles, this.particleMaterial);
    points.frustumCulled = false;
    points.renderOrder = 3;

    // Skill constellation links.
    const linkPoints: THREE.Vector3[] = [];
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    for (let i = 0; i < SKILL_CLUSTER_COUNT; i++) {
      clusterCenter(i, a);
      clusterCenter((i + 1) % SKILL_CLUSTER_COUNT, b);
      linkPoints.push(new THREE.Vector3(), a.clone(), a.clone(), b.clone());
    }
    const linkGeometry = new THREE.BufferGeometry().setFromPoints(linkPoints);
    this.links = new THREE.LineSegments(linkGeometry, this.linkMaterial);
    this.spinner.add(points, this.links);

    // Hero emblem: lime disc and a thin outline ring behind the core.
    const discGeometry = new THREE.CircleGeometry(EMBLEM.discRadius, 96);
    const disc = new THREE.Mesh(discGeometry, this.discMaterial);
    // Same plane as the core (not behind it): perspective would otherwise pull the disc towards
    // the screen centre, leaving the core off-centre on it and out of line with the CSS poster.
    disc.position.set(0, 0, -0.02);
    disc.renderOrder = 0;
    const discRingPoints: THREE.Vector3[] = [];
    for (let i = 0; i <= 128; i++) {
      const angle = (i / 128) * Math.PI * 2;
      discRingPoints.push(new THREE.Vector3(Math.cos(angle) * EMBLEM.ringRadius, Math.sin(angle) * EMBLEM.ringRadius, 0));
    }
    const discRingGeometry = new THREE.BufferGeometry().setFromPoints(discRingPoints);
    const discRing = new THREE.LineLoop(discRingGeometry, this.discRingMaterial);
    discRing.position.copy(disc.position);
    this.emblemGroup.add(disc, discRing);

    // Small faceted core.
    const coreGeometry = new THREE.IcosahedronGeometry(1.05, 1);
    const edgeGeometry = new THREE.EdgesGeometry(coreGeometry);
    const innerGeometry = new THREE.IcosahedronGeometry(0.34, 0);
    this.coreInner = new THREE.Mesh(innerGeometry, this.glowMaterial);
    this.core.add(new THREE.Mesh(coreGeometry, this.faceMaterial), new THREE.LineSegments(edgeGeometry, this.edgeMaterial), this.coreInner);

    // Orbit rings with nodes.
    const nodeGeometry = new THREE.SphereGeometry(1, 14, 14);
    ORBITS.forEach((orbit) => {
      const tilt = new THREE.Group();
      tilt.rotation.set(orbit.tilt[0], orbit.tilt[1], orbit.tilt[2]);
      const spin = new THREE.Group();
      const ring: THREE.Vector3[] = [];
      for (let k = 0; k <= 180; k++) {
        const angle = (k / 180) * Math.PI * 2;
        ring.push(new THREE.Vector3(Math.cos(angle) * orbit.radius, Math.sin(angle) * orbit.radius, 0));
      }
      const ringGeometry = new THREE.BufferGeometry().setFromPoints(ring);
      this.disposables.push(ringGeometry);
      const loop = new THREE.LineLoop(ringGeometry, this.ringMaterial);
      loop.renderOrder = 2;
      spin.add(loop);
      for (let j = 0; j < orbit.nodes; j++) {
        const angle = (j / orbit.nodes) * Math.PI * 2;
        const hot = j === 0;
        const node = new THREE.Mesh(nodeGeometry, hot ? this.glowMaterial : this.nodeMaterial);
        node.position.set(Math.cos(angle) * orbit.radius, Math.sin(angle) * orbit.radius, 0);
        node.scale.setScalar(hot ? 0.075 : 0.042);
        spin.add(node);
      }
      tilt.add(spin);
      this.orbitRig.add(tilt);
      this.spinGroups.push(spin);
    });

    this.anchor.add(this.emblemGroup, this.spinner, this.core, this.orbitRig);
    const fill = new THREE.DirectionalLight(0xffffff, 0.8);
    fill.position.set(-2, 3, 4);
    this.key.position.set(-3, 2, 4);
    this.rim.position.set(3, -2, -2);
    this.root.add(this.ambient, fill, this.key, this.rim, this.anchor);

    this.disposables.push(
      this.particles,
      this.particleMaterial,
      discGeometry,
      discRingGeometry,
      this.discMaterial,
      this.discRingMaterial,
      linkGeometry,
      coreGeometry,
      edgeGeometry,
      innerGeometry,
      nodeGeometry,
      this.faceMaterial,
      this.edgeMaterial,
      this.glowMaterial,
      this.ringMaterial,
      this.nodeMaterial,
      this.linkMaterial,
    );

    this.loadPortraitForm();
  }

  /** Builds the stipple-portrait particle form from the photo once it has loaded. */
  private loadPortraitForm() {
    if (typeof Image === "undefined") return;
    const image = new Image();
    image.decoding = "async";
    image.onload = () => {
      if (this.disposed) return;
      const width = 160;
      const height = Math.round((image.height / image.width) * width);
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context) return;
      context.drawImage(image, 0, 0, width, height);
      const pixels = context.getImageData(0, 0, width, height).data;
      this.forms.set("portrait", buildPortraitForm(pixels, width, height, this.n));
      this.onAsset?.();
    };
    image.src = PORTRAIT_PHOTO;
  }

  private applyTheme(theme: "light" | "dark") {
    if (theme === this.theme) return;
    this.theme = theme;
    const p = PALETTE[theme];
    this.particleMaterial.uniforms.uColor.value.set(p.particle);
    this.discMaterial.color.set(p.disc);
    this.discRingMaterial.color.set(p.ring);
    this.faceMaterial.color.set(p.face);
    this.faceMaterial.metalness = p.metalness;
    this.faceMaterial.roughness = p.roughness;
    this.edgeMaterial.color.set(p.edge);
    this.edgeMaterial.opacity = p.edgeOpacity;
    this.glowMaterial.color.set(p.glow);
    this.ringMaterial.color.set(p.ring);
    this.nodeMaterial.color.set(p.node);
    this.linkMaterial.color.set(p.ring);
    this.ambient.intensity = p.ambient;
    this.key.intensity = p.key;
    this.key.color.set(p.keyColor);
    this.rim.color.set(p.rim);
  }

  /** Advances one frame. Returns true while something is still moving (for on-demand rendering). */
  update({ state, delta, time, viewport, size, pixelRatio, pointer }: FrameInput): boolean {
    this.applyTheme(state.theme);
    const reduced = state.reducedMotion;
    const dt = Math.min(delta, 1 / 20);
    const compact = size.width < 1024;
    const layout = (compact ? COMPACT : DESKTOP)[state.section];
    const form = resolveForm(state, this.forms.has("portrait"));
    const target = this.forms.get(form)!;
    const v = this.live;
    const snap = reduced || !this.started;
    const step = (current: number, goal: number, rate: number) => (snap ? goal : damp(current, goal, rate, dt));

    // Placement. Small screens: a DOM stage wins over the fixed layout. Desktop: centre the form in
    // the free stage right of the text column and scale it to fit that stage's width and height.
    const staged = compact && state.hasStage;
    const baseScale = Math.min(viewport.height / 6.2, compact ? viewport.width / 4.6 : viewport.width / 9.5);
    let goalX = layout.x * viewport.width;
    const goalY = staged ? state.stageY * viewport.height : layout.y * viewport.height;
    let goalScale = layout.scale * baseScale;
    if (staged) {
      goalX = state.stageX * viewport.width;
      goalScale = (state.stageH * viewport.height) / (EXTENT[form] ?? 4.4);
    } else if (!compact && state.freeRight - state.freeLeft > 0.15) {
      const [formWidth, formHeight] = DIMS[form];
      const freeWidth = (state.freeRight - state.freeLeft) * viewport.width;
      goalX = ((state.freeLeft + state.freeRight) / 2 - 0.5) * viewport.width;
      goalScale = Math.min((freeWidth * 0.92) / formWidth, (viewport.height * 0.74) / formHeight, goalScale);
    }
    const follow = staged ? 16 : 2.4;
    // Phones/tablets, text-only section: fade out where it is instead of gliding to a corner.
    const fadingAway = compact && !staged && layout.opacity === 0;
    if (!fadingAway) {
      v.x = step(v.x, goalX, follow);
      v.y = step(v.y, goalY, follow);
      v.scale = step(v.scale, goalScale, 2.6);
    }
    v.core = step(v.core, layout.core, 3);
    v.coreX = step(v.coreX, layout.coreX, 3);
    v.coreY = step(v.coreY, layout.coreY, 3);
    v.orbit = step(v.orbit, layout.orbit, 3);
    v.emblem = step(v.emblem, layout.emblem, 3.2);
    const goalOpacity = state.section === "hero" ? layout.opacity : staged ? 1 : layout.opacity;
    v.opacity = reduced ? goalOpacity : damp(v.opacity, goalOpacity, fadingAway ? 7 : 2, dt);
    v.accentMix = step(v.accentMix, form === "knot" ? 1 : 0, 2.5);
    v.links = step(v.links, form === "constellation" ? 1 : 0, 3);

    this.anchor.position.set(v.x, v.y, 0);
    this.anchor.scale.setScalar(v.scale);
    const tiltX = (reduced ? 0 : pointer.y * 0.16) + (form === "tiers" ? 0.38 : 0);
    const tiltY = reduced ? 0 : pointer.x * 0.26;
    this.anchor.rotation.x = step(this.anchor.rotation.x, tiltX, 2);
    this.anchor.rotation.y = step(this.anchor.rotation.y, tiltY, 2);
    // The flat disc stays nearly face-on; the core and rings carry the parallax.
    this.emblemGroup.rotation.x = -this.anchor.rotation.x * 0.8;
    this.emblemGroup.rotation.y = -this.anchor.rotation.y * 0.8;

    const sway = SWAY.includes(form);
    if (reduced) {
      if (sway) this.spinner.rotation.y = 0;
    } else if (sway) {
      const amplitude = form === "portrait" ? 0.12 : 0.32;
      this.spinner.rotation.y = damp(this.spinner.rotation.y, Math.sin(time * 0.45) * amplitude, 1.6, dt);
    } else {
      this.spinner.rotation.y += dt * 0.12;
    }

    // Particles morph toward the active form, index to index.
    const position = this.particles.getAttribute("position") as THREE.BufferAttribute;
    const arr = position.array as Float32Array;
    const k = reduced ? 1 : 1 - Math.exp(-2.4 * dt);
    let moving = false;
    for (let i = 0; i < this.n; i++) {
      const rate = reduced ? 1 : Math.min(1, k * this.speeds[i] * 1.35);
      const o = i * 3;
      const dx = target[o] - arr[o];
      const dy = target[o + 1] - arr[o + 1];
      const dz = target[o + 2] - arr[o + 2];
      if (!moving && dx * dx + dy * dy + dz * dz > 1e-7) moving = true;
      arr[o] += dx * rate;
      arr[o + 1] += dy * rate;
      arr[o + 2] += dz * rate;
    }
    if (moving) position.needsUpdate = true;

    // Particle uniforms.
    const palette = PALETTE[state.theme];
    const uniforms = this.particleMaterial.uniforms;
    this.accentA.set(palette.accent);
    this.accentB.set(palette.gold);
    uniforms.uAccent.value.copy(this.accentA).lerp(this.accentB, v.accentMix);
    uniforms.uOpacity.value = v.opacity * (form === "portrait" ? 1 : palette.particleOpacity);
    uniforms.uPixelRatio.value = pixelRatio;
    uniforms.uSize.value = (compact ? 1.9 : 2.15) * (form === "portrait" ? 1.05 : 1);
    uniforms.uTime.value = reduced ? 0 : time;
    const activeGroup = form === "constellation" ? state.skillGroup : -1;
    uniforms.uActiveGroup.value = activeGroup;
    uniforms.uDim.value = activeGroup >= 0 ? 1 : 0;

    // Hero emblem: the disc grows in on the first frames, then fades with the section.
    if (this.introStart < 0) this.introStart = time;
    const intro = reduced ? 1 : Math.min(1, (time - this.introStart) / 1.4);
    const eased = 1 - Math.pow(1 - intro, 3);
    this.emblemGroup.visible = v.emblem > 0.01;
    this.emblemGroup.scale.setScalar(Math.max(0.0001, eased * (0.9 + 0.1 * v.emblem)));
    this.discMaterial.opacity = v.emblem;
    this.discRingMaterial.opacity = v.emblem * palette.ringOpacity * 0.9;

    // Core and orbit rig.
    this.core.visible = v.core > 0.01;
    this.core.scale.setScalar(Math.max(v.core * (0.35 + 0.65 * eased), 0.0001));
    this.core.position.set(v.coreX, v.coreY, 0);
    this.orbitRig.visible = v.orbit > 0.01;
    this.orbitRig.scale.setScalar(Math.max(v.orbit, 0.0001));
    this.ringMaterial.opacity = palette.ringOpacity;
    if (!reduced) {
      this.core.rotation.y += dt * 0.5;
      this.core.rotation.x += dt * 0.15;
      this.coreInner.rotation.y -= dt * 0.7;
      this.spinGroups.forEach((group, i) => {
        group.rotation.z += dt * ORBITS[i].speed;
      });
    }
    this.linkMaterial.opacity = v.links * palette.ringOpacity;
    this.links.visible = v.links > 0.01;

    this.started = true;
    return reduced && moving;
  }

  dispose() {
    this.disposed = true;
    this.disposables.forEach((d) => d.dispose());
  }
}
