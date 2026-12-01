import type { BeyondShape, ProjectSlug } from "@/data/portfolio";

/**
 * A tiny framework-free store shared between the DOM (scroll, buttons) and the WebGL scene.
 * The scene reads it inside `useFrame`, so updates never trigger React re-renders.
 */
export type SceneSection =
  | "hero"
  | "about"
  | "experience"
  | "work"
  | "toolkit"
  | "education"
  | "beyond"
  | "contact";

export type SceneState = {
  section: SceneSection;
  project: ProjectSlug;
  skillGroup: number;
  beyond: BeyondShape;
  /** 0 at the top of the page, 1 at the bottom. */
  pageProgress: number;
  /** How far the hero has scrolled out of view, 0 → 1. */
  heroExit: number;
  theme: "light" | "dark";
  reducedMotion: boolean;
  /**
   * Optional DOM "stage" for the active section (small screens): an empty element the 3D form
   * attaches to, so it scrolls with the layout instead of floating over text.
   * stageX / stageY are the stage centre relative to the viewport centre (-0.5…0.5, y up),
   * stageH is the stage height as a fraction of the viewport height.
   */
  hasStage: boolean;
  stageX: number;
  stageY: number;
  stageH: number;
  /**
   * Desktop: the free stage between the active section's text column and the right edge of the
   * viewport, as fractions of the viewport width. Forms are centred in it and scaled to fit.
   */
  freeLeft: number;
  freeRight: number;
};

type Listener = (state: SceneState) => void;

const state: SceneState = {
  section: "hero",
  project: "partproof",
  skillGroup: -1,
  beyond: "ball",
  pageProgress: 0,
  heroExit: 0,
  theme: "dark",
  reducedMotion: false,
  hasStage: false,
  stageX: 0,
  stageY: 0,
  stageH: 0,
  freeLeft: 0.6,
  freeRight: 0.975,
};

const listeners = new Set<Listener>();

export const sceneStore = {
  get: (): Readonly<SceneState> => state,
  set(patch: Partial<SceneState>) {
    let changed = false;
    for (const key of Object.keys(patch) as (keyof SceneState)[]) {
      if (state[key] !== patch[key]) {
        (state as Record<keyof SceneState, unknown>)[key] = patch[key];
        changed = true;
      }
    }
    if (changed) listeners.forEach((listener) => listener(state));
  },
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
