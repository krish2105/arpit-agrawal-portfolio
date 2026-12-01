"use client";

import { useSyncExternalStore } from "react";
import { readMotion, readTheme, type MotionPref, type Theme } from "./preferences";

function subscribe(onChange: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  window.addEventListener("aa:preferences", onChange);
  media.addEventListener("change", onChange);
  return () => {
    window.removeEventListener("aa:preferences", onChange);
    media.removeEventListener("change", onChange);
  };
}

/** Theme and motion preference, read from <html data-*> (set before paint by the head script). */
export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, readTheme, () => "light");
}

export function useMotionPref(): MotionPref {
  return useSyncExternalStore(subscribe, readMotion, () => "full");
}
