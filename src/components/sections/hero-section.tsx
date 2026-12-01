import type { CSSProperties } from "react";
import { ArrowDown, ArrowRight, Download } from "lucide-react";
import { person } from "@/data/portfolio";
import { EmblemPoster } from "@/components/ui/emblem-poster";

function Headline() {
  const marked = person.headlineMarked.split(" ");
  const words = person.headline.split(" ");
  const start = words.findIndex((w, i) => words.slice(i, i + marked.length).join(" ") === person.headlineMarked);
  let index = 0;
  const word = (text: string) => (
    <span key={`${text}-${index}`} className="word-mask">
      <span style={{ "--i": index++ } as CSSProperties}>{text}</span>
    </span>
  );
  const before = words.slice(0, start);
  const highlight = words.slice(start, start + marked.length);
  const after = words.slice(start + marked.length);
  return (
    <h1 id="hero-title" className="font-display text-hero font-bold tracking-[-0.035em] text-balance">
      <span className="sr-only">{person.headline}</span>
      <span aria-hidden="true">
        {before.map((w) => [word(w), " "])}
        <span className="marker">{highlight.map((w, i) => [word(w), i < highlight.length - 1 ? " " : ""])}</span>{" "}
        {after.map((w, i) => [word(w), i < after.length - 1 ? " " : ""])}
      </span>
    </h1>
  );
}

export function HeroSection() {
  return (
    <section
      id="top"
      data-section="hero"
      aria-labelledby="hero-title"
      className="relative z-10 flex min-h-[100svh] flex-col justify-end overflow-x-clip pt-[52svh] pb-14 sm:pt-[50svh] lg:justify-center lg:pt-32 lg:pb-24"
    >
      {/* Small screens: the 3D core attaches to this stage so it scrolls with the hero. */}
      <div data-stage aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[6.5svh] h-[44svh] lg:hidden" />
      <EmblemPoster />

      <div className="shell relative">
        <div className="lg:w-[58%]" data-content-column>
          <p className="eyebrow fade-up" style={{ "--d": "60ms" } as CSSProperties}>
            <span className="size-2 rounded-[2px] bg-lime ring-1 ring-line" aria-hidden />
            AI · Data · Software
          </p>
          <div className="mt-6">
            <Headline />
          </div>
          <p
            className="fade-up mt-7 max-w-xl text-lg leading-relaxed text-ink-2 md:text-xl"
            style={{ "--d": "520ms" } as CSSProperties}
          >
            {person.intro}
          </p>
          <div className="fade-up mt-9 flex flex-wrap gap-3" style={{ "--d": "640ms" } as CSSProperties}>
            <a
              href="#work"
              className="group inline-flex items-center gap-2 rounded-full bg-lime px-6 py-3.5 font-medium text-on-lime ring-1 ring-line transition-transform hover:-translate-y-0.5"
            >
              Explore my work
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </a>
            <a
              href={person.links.resume}
              download
              className="inline-flex items-center gap-2 rounded-full border border-line-strong px-6 py-3.5 font-medium transition-colors hover:bg-surface-2"
            >
              <Download className="size-4" aria-hidden />
              Download résumé <span className="sr-only">(PDF)</span>
            </a>
          </div>
          <dl
            className="fade-up mt-12 grid max-w-xl grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-6 sm:grid-cols-3"
            style={{ "--d": "760ms" } as CSSProperties}
          >
            <div>
              <dt className="label-mono">Based in</dt>
              <dd className="mt-1 text-sm">{person.location}</dd>
            </div>
            <div>
              <dt className="label-mono">Studying</dt>
              <dd className="mt-1 text-sm">MAIB · SP Jain</dd>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <dt className="label-mono">Graduated</dt>
              <dd className="mt-1 text-sm">B.Tech CSE (AI & ML)</dd>
            </div>
          </dl>
        </div>

      </div>

      <a
        href="#about"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 lg:flex"
        aria-label="Scroll to About"
      >
        <span className="label-mono">Scroll</span>
        <span className="relative block h-10 w-px overflow-hidden bg-line">
          <span className="scroll-cue-line absolute inset-0 bg-ink" />
        </span>
        <ArrowDown className="sr-only" aria-hidden />
      </a>
    </section>
  );
}
