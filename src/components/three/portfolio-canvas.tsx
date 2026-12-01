"use client";

import { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { sceneStore } from "@/lib/scene-store";
import { Formation } from "./formation";

type Props = { onContextLost: () => void };

function pickParticleCount() {
  const narrow = window.matchMedia("(max-width: 767px)").matches;
  const cores = navigator.hardwareConcurrency ?? 4;
  // The stipple portrait needs density to read as a face; the morph loop is cheap (CPU lerp).
  if (narrow) return 3600;
  if (cores <= 4) return 6000;
  return 9000;
}

/** The single shared WebGL canvas. Loaded lazily, client-only, behind a capability check. */
export default function PortfolioCanvas({ onContextLost }: Props) {
  const [reduced, setReduced] = useState(() => sceneStore.get().reducedMotion);
  const [particleCount] = useState(() => pickParticleCount());
  const narrow = particleCount < 4000;
  const maxDpr = narrow ? 1.25 : 1.6;
  const [dpr, setDpr] = useState(maxDpr);
  // E2E tests set window.__AA_TEST__ so they can read rendered pixels back from the canvas.
  const [readable] = useState(() => (window as Window & { __AA_TEST__?: boolean }).__AA_TEST__ === true);

  useEffect(() => sceneStore.subscribe((s) => setReduced(s.reducedMotion)), []);

  return (
    <Canvas
      dpr={[1, dpr]}
      flat
      frameloop={reduced ? "demand" : "always"}
      camera={{ position: [0, 0, 9], fov: 35, near: 0.1, far: 50 }}
      gl={{ antialias: !narrow, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: readable }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.domElement.addEventListener("webglcontextlost", (event) => {
          event.preventDefault();
          onContextLost();
        });
      }}
      style={{ position: "absolute", inset: 0 }}
    >
      <PerformanceMonitor
        onDecline={() => setDpr(1)}
        onIncline={() => setDpr(maxDpr)}
        flipflops={3}
        onFallback={() => setDpr(1)}
      />
      <Formation particleCount={particleCount} />
    </Canvas>
  );
}
