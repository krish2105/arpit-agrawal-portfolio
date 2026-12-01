/**
 * Static vector version of the hero emblem (lime disc, orbit rings, faceted core). It is the
 * poster while the WebGL scene loads and the hero visual when WebGL is unavailable. On desktop
 * its geometry comes from the .emblem-poster CSS (globals.css), which mirrors the free-stage
 * fitting in core-scene.ts, so the hand-over to WebGL is a cross-fade rather than a jump.
 */
export function EmblemPoster() {
  const hex = Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return [Math.cos(a) * 92, Math.sin(a) * 92] as const;
  });
  const outline = hex.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return (
    <div aria-hidden="true" className="core-fallback emblem-poster pointer-events-none absolute inset-0" data-testid="core-fallback">
      <div className="emblem-part emblem-disc absolute top-[28.5svh] left-1/2 size-[26.4svh] -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime"
        data-testid="emblem-disc" />
      <svg
        viewBox="-100 -100 200 200"
        className="emblem-part emblem-rings absolute top-[28.5svh] left-1/2 h-[44svh] w-[44svh] -translate-x-1/2 -translate-y-1/2 overflow-visible"
      >
        <g fill="none" stroke="var(--ink)" strokeOpacity="0.35">
          <ellipse rx="84" ry="30" vectorEffect="non-scaling-stroke" />
          <ellipse rx="100" ry="25" vectorEffect="non-scaling-stroke" />
        </g>
      </svg>
      <svg
        viewBox="-100 -100 200 200"
        className="emblem-part emblem-core absolute top-[28.5svh] left-1/2 size-[13.7svh] -translate-x-1/2 -translate-y-1/2"
      >
        <polygon points={outline} fill="var(--surface-2)" stroke="var(--ink)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        <g stroke="var(--ink)" strokeOpacity="0.45">
          {hex.map(([x, y], i) => (
            <line key={i} x1="0" y1="0" x2={x} y2={y} vectorEffect="non-scaling-stroke" />
          ))}
        </g>
        <polygon points="0,-30 26,15 -26,15" fill="var(--lime)" stroke="var(--ink)" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}
