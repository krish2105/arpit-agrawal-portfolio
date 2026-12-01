export type Theme = "light" | "dark";
export type MotionPref = "full" | "reduce";

/** Versioned key: bumping it resets saved choices once (v2 = dark became the default). */
export const THEME_KEY = "aa-theme-v2";
export const MOTION_KEY = "aa-motion";

/**
 * Runs in <head> before first paint so the page never flashes the wrong theme.
 * Dark is the default theme; motion follows the OS unless the visitor chose otherwise.
 */
export const preferencesScript = `(function(){try{var d=document.documentElement;var t=localStorage.getItem("${THEME_KEY}");d.dataset.theme=t==="light"?"light":"dark";var m=localStorage.getItem("${MOTION_KEY}");var os=window.matchMedia("(prefers-reduced-motion: reduce)").matches;d.dataset.motion=m==="reduce"||(m!=="full"&&os)?"reduce":"full";}catch(e){}})();`;

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage can be unavailable (private mode); the in-page state still updates.
  }
}

export function readTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

export function writeTheme(theme: Theme) {
  const root = document.documentElement;
  // Suspend transitions while the colour tokens flip, so nothing fades through grey.
  root.dataset.themeSwitching = "";
  root.dataset.theme = theme;
  void getComputedStyle(root).backgroundColor; // apply the new colours with transitions off
  safeSet(THEME_KEY, theme);
  window.dispatchEvent(new CustomEvent("aa:preferences"));
  requestAnimationFrame(() => requestAnimationFrame(() => delete root.dataset.themeSwitching));
}

export function readMotion(): MotionPref {
  return document.documentElement.dataset.motion === "reduce" ? "reduce" : "full";
}

export function writeMotion(motion: MotionPref) {
  document.documentElement.dataset.motion = motion;
  safeSet(MOTION_KEY, motion);
  window.dispatchEvent(new CustomEvent("aa:preferences"));
}

export function osPrefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function storedMotion(): string | null {
  return safeGet(MOTION_KEY);
}
