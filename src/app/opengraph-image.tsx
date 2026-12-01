import { ImageResponse } from "next/og";
import { person } from "@/data/portfolio";

export const alt = "Arpit Agrawal — Building intelligent products at the intersection of AI, data & engineering";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Share card generated from the site's own design tokens (light theme). */
export default function OpenGraphImage() {
  const ink = "#111214";
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#F6F6F1",
          backgroundImage:
            "linear-gradient(rgba(17,18,20,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(17,18,20,0.05) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
          color: ink,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 14,
              background: "#D2FF3D",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 28,
              fontWeight: 700,
            }}
          >
            AR
          </div>
          <div style={{ fontSize: 26, letterSpacing: 4, textTransform: "uppercase", color: "#5A5E66" }}>
            AI · Data · Software
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.02, letterSpacing: -2, maxWidth: 1000 }}>
            Building intelligent products at the intersection of AI, data & engineering.
          </div>
          <div style={{ display: "flex", marginTop: 36, fontSize: 30, color: "#33363C" }}>
            {person.name} · {person.location}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
