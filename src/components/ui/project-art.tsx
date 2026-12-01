import type { ProjectSlug } from "@/data/portfolio";

/**
 * Abstract, clearly non-literal visuals for each project. They describe the idea
 * (evidence ledger, traced citations, woven silk) and never imitate a product screenshot.
 */
export function ProjectArt({ slug, className }: { slug: ProjectSlug; className?: string }) {
  if (slug === "partproof") return <PartProofArt className={className} />;
  if (slug === "sanad") return <SanadArt className={className} />;
  return <KosaArt className={className} />;
}

const mono = { fontFamily: "var(--font-geist-mono)", fontSize: 11, letterSpacing: "0.08em" };

function PartProofArt({ className }: { className?: string }) {
  const rows = [
    { label: "PART NO.", ok: true },
    { label: "FITMENT", ok: false },
    { label: "CONDITION", ok: true },
    { label: "BRAND", ok: false },
  ];
  return (
    <svg viewBox="0 0 320 204" className={className} role="img" aria-label="Abstract drawing: an auto part beside an evidence checklist with verified and unverified fields">
      <g fill="none" stroke="var(--ink)" strokeWidth="1.2" transform="translate(86 96)">
        <circle r="44" />
        <circle r="16" />
        {Array.from({ length: 10 }, (_, i) => (
          <rect key={i} x="-6" y="-56" width="12" height="13" rx="1.5" transform={`rotate(${i * 36})`} />
        ))}
        <path d="M-70 -70h16M-70 -70v16M70 70h-16M70 70v-16" strokeOpacity="0.5" />
      </g>
      <line x1="150" y1="40" x2="150" y2="160" stroke="var(--line-strong)" strokeDasharray="2 4" />
      {rows.map((row, i) => (
        <g key={row.label} transform={`translate(166 ${52 + i * 30})`}>
          <text x="0" y="10" fill="var(--ink)" style={mono}>
            {row.label}
          </text>
          {row.ok ? (
            <rect x="122" y="0" width="14" height="14" rx="3" fill="var(--lime)" stroke="var(--ink)" />
          ) : (
            <rect x="122" y="0" width="14" height="14" rx="3" fill="none" stroke="var(--ink)" strokeDasharray="2.5 2.5" />
          )}
        </g>
      ))}
      <text x="160" y="194" fill="var(--muted)" textAnchor="middle" style={mono}>
        LLM PROPOSES · RULES VALIDATE
      </text>
    </svg>
  );
}

function SanadArt({ className }: { className?: string }) {
  const cards = [28, 76, 124];
  return (
    <svg viewBox="0 0 320 180" className={className} role="img" aria-label="Abstract drawing: a quote traced by threads to three source cards, one thread broken and marked unverified">
      <g fill="var(--ink)">
        <rect x="24" y="66" width="44" height="10" rx="2" />
        <rect x="24" y="84" width="34" height="10" rx="2" />
      </g>
      <rect x="24" y="102" width="40" height="10" rx="2" fill="var(--lime)" stroke="var(--ink)" />
      <g fill="none" stroke="var(--ink)" strokeWidth="1.2">
        <path d="M70 71 C 130 71, 140 44, 182 44" />
        <path d="M60 89 C 130 89, 140 92, 182 92" />
        <path d="M66 107 C 130 107, 140 140, 182 140" strokeDasharray="4 4" />
      </g>
      {cards.map((y, i) => (
        <g key={y} transform={`translate(182 ${y})`}>
          <rect width="116" height="32" rx="5" fill="var(--surface)" stroke="var(--ink)" />
          <rect x="10" y="9" width={i === 2 ? 46 : 74} height="4" rx="2" fill="var(--muted)" />
          <rect x="10" y="19" width={i === 1 ? 52 : 86} height="4" rx="2" fill="var(--line-strong)" />
        </g>
      ))}
      <text x="190" y="176" fill="var(--muted)" style={mono}>
        ? UNVERIFIED
      </text>
    </svg>
  );
}

function KosaArt({ className }: { className?: string }) {
  const rows = [24, 50, 76, 102, 128, 154];
  return (
    <svg viewBox="0 0 320 180" className={className} role="img" aria-label="Abstract drawing: interwoven silk threads">
      <g fill="none" stroke="var(--gold)" strokeOpacity="0.4" strokeWidth="1">
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M${20 + i * 35} 0V180`} />
        ))}
      </g>
      <g fill="none" stroke="var(--gold)" strokeWidth="1.6" strokeLinecap="round">
        {rows.map((y, i) => (
          <path
            key={y}
            d={`M0 ${y} Q 17.5 ${y + (i % 2 ? 11 : -11)} 35 ${y} T 70 ${y} T 105 ${y} T 140 ${y} T 175 ${y} T 210 ${y} T 245 ${y} T 280 ${y} T 315 ${y}`}
          />
        ))}
      </g>
      <circle cx="245" cy="76" r="5" fill="var(--gold)" />
    </svg>
  );
}
