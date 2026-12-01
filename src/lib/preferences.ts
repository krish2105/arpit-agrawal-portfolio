export type Theme = "light" | "dark";
export type MotionPref = "full" | "reduce";

export const THEME_KEY = "aa-theme";
export const MOTION_KEY = "aa-motion";

/**
 * Runs in <head> before first paint so the page never flashes the wrong theme.
 * Light is the default theme; motion follows the OS unless the visitor chose otherwise.
 */
export const preferencesScript = `(function(){try{var d=document.documentElement;var t=localStorage.getItem("${THEME_KEY}");d.dataset.theme=t==="dark"?"dark":"light";var m=localStorage.getItem("${MOTION_KEY}");var os=window.matchMedia("(prefers-reduced-motion: reduce)").matches;d.dataset.motion=m==="reduce"||(m!=="full"&&os)?"reduce":"full";}catch(e){}})();`;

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
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function writeTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  safeSet(THEME_KEY, theme);
  window.dispatchEvent(new CustomEvent("aa:preferences"));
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
