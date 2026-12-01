"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const PortfolioCanvas = dynamic(() => import("./portfolio-canvas"), { ssr: false });

type Mode = "pending" | "webgl" | "fallback";

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    const ok = Boolean(context);
    (context as WebGLRenderingContext | null)?.getExtension("WEBGL_lose_context")?.loseContext();
    return ok;
  } catch {
    return false;
  }
}

/**
 * Fixed, decorative layer behind the page. Content never depends on it: until the scene is
 * ready (or if WebGL is unavailable) the hero shows a static SVG core instead.
 */
export function SceneLoader() {
  const [mode, setMode] = useState<Mode>("pending");

  useEffect(() => {
    const root = document.documentElement;
    const forced = new URLSearchParams(window.location.search).has("no-webgl");
    if (forced || !supportsWebGL()) {
      // Nothing to mount: the hero keeps its static SVG core.
      root.dataset.scene = "fallback";
      return;
    }
    // Defer the 3D bundle until the browser is idle so text and LCP land first.
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const handle = idle(() => setMode("webgl"), { timeout: 1200 });
    return () => cancel(handle);
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0" data-testid="scene-layer">
      {mode === "webgl" && (
        <PortfolioCanvas
          onContextLost={() => {
            document.documentElement.dataset.scene = "fallback";
            setMode("fallback");
          }}
        />
      )}
    </div>
  );
}
