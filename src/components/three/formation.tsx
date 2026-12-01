"use client";

import { useEffect, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { sceneStore } from "@/lib/scene-store";
import { CoreScene } from "./core-scene";

/** Window-level pointer so the canvas never has to intercept events from the page. */
const pointer = { x: 0, y: 0 };

/** Mounts the imperative CoreScene and drives it from the render loop. */
export function Formation({ particleCount }: { particleCount: number }) {
  const invalidate = useThree((s) => s.invalidate);
  const [scene] = useState(() => new CoreScene(particleCount, () => invalidate()));

  useEffect(() => () => scene.dispose(), [scene]);

  // In on-demand mode (reduced motion), any store change should paint a new frame.
  useEffect(() => sceneStore.subscribe(() => invalidate()), [invalidate]);

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((frame, delta) => {
    const stillMoving = scene.update({
      state: sceneStore.get(),
      delta,
      time: frame.clock.elapsedTime,
      viewport: frame.viewport,
      size: frame.size,
      pixelRatio: frame.gl.getPixelRatio(),
      pointer,
    });
    if (stillMoving) frame.invalidate();
    const root = document.documentElement;
    if (root.dataset.scene !== "ready") root.dataset.scene = "ready";
  });

  return <primitive object={scene.root} />;
}
