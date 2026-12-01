import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { projects, type ProjectSlug } from "@/data/portfolio";
import { ScrollDirector } from "@/components/layout/scroll-director";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ProjectArt } from "@/components/ui/project-art";
import { Reveal } from "@/components/ui/reveal";
import { RevealObserver } from "@/components/ui/reveal-observer";
import { cn } from "@/lib/utils";

export function caseStudyMetadata(slug: ProjectSlug): Metadata {
  const project = projects.find((p) => p.slug === slug);
  if (!project) return {};
  return {
    title: `${project.title} — ${project.kicker}`,
    description: project.summary,
    openGraph: { title: `${project.title} — case study`, description: project.summary },
    alternates: process.env.NEXT_PUBLIC_SITE_URL ? { canonical: `/work/${slug}` } : undefined,
  };
}

function Block({ label, title, children, id }: { label: string; title: string; children: React.ReactNode; id: string }) {
  return (
    <Reveal>
      <section aria-labelledby={id} className="grid gap-6 border-t border-line py-12 md:grid-cols-[13rem_1fr] md:gap-12 md:py-16">
        <p className="label-mono pt-2">{label}</p>
        <div>
          <h2 id={id} className="font-display text-3xl font-bold tracking-[-0.03em] md:text-4xl">
            {title}
          </h2>
          <div className="mt-5 max-w-3xl text-lg leading-relaxed text-ink-2">{children}</div>
        </div>
      </section>
    </Reveal>
  );
}

export function CaseStudyPage({ slug }: { slug: ProjectSlug }) {
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  const cs = project.caseStudy;
  const warm = slug === "kosa-ki-kala";

  return (
    <>
      <SiteHeader variant="page" />
      <ScrollDirector />
      <RevealObserver />
      <main id="main" tabIndex={-1} className="relative z-10 outline-none">
        <div className="shell pt-28 md:pt-36">
          <Link href="/#work" className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-ink">
            <ArrowLeft className="size-4" aria-hidden /> All work
          </Link>

          <header className="mt-10 grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div>
              <p className="eyebrow fade-up">
                <span className="size-2 rounded-[2px] bg-lime ring-1 ring-line" aria-hidden />
                Case study · {project.kicker}
              </p>
              <h1 className="fade-up mt-5 font-display text-hero font-bold tracking-[-0.04em]" style={{ "--d": "80ms" } as React.CSSProperties}>
                {project.title}
              </h1>
              <p className="fade-up mt-6 max-w-2xl text-xl leading-relaxed text-ink-2" style={{ "--d": "180ms" } as React.CSSProperties}>
                {project.summary}
              </p>
            </div>
            <div
              className={cn("fade-up rounded-3xl border border-line p-6", warm ? "bg-warm" : "grid-paper bg-surface")}
              style={{ "--d": "260ms" } as React.CSSProperties}
            >
              <ProjectArt slug={slug} className="h-auto w-full" />
            </div>
          </header>

          <dl className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-4">
            {[
              { k: "Role", v: project.role },
              { k: "Context", v: project.context },
              { k: "Timeline", v: project.period ?? "Hackathon build" },
              { k: "Status", v: project.status },
            ].map((item) => (
              <div key={item.k} className="bg-surface p-5">
                <dt className="label-mono">{item.k}</dt>
                <dd className="mt-2 text-sm font-medium leading-snug">{item.v}</dd>
              </div>
            ))}
          </dl>

          {project.links.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-3">
              {project.links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-line-strong px-5 py-2.5 text-sm font-medium transition-colors hover:bg-surface-2"
                >
                  {link.label} on GitHub
                  {link.note && <span className="text-muted">· {link.note}</span>}
                  <span className="sr-only">(opens in a new tab)</span>
                  <ArrowUpRight className="size-4" aria-hidden />
                </a>
              ))}
            </div>
          )}

          <div className="mt-16">
            <Block label="01 · Overview" title="What it is" id="overview">
              <p>{cs.overview}</p>
            </Block>
            <Block label="02 · Problem" title="Why it was worth solving" id="problem">
              <p>{cs.problem}</p>
            </Block>
            <Block label="03 · Approach" title="How it works" id="approach">
              <ul className="space-y-3">
                {cs.approach.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span className="mt-[0.72em] h-px w-4 shrink-0 bg-ink" aria-hidden />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Block>
            <Block label="04 · Workflow" title="The pipeline, step by step" id="workflow">
              <ol className="mt-2 grid gap-3 sm:grid-cols-2 xl:grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))]">
                {cs.workflow.map((step, i) => (
                  <li key={step.step} className="relative rounded-2xl border border-line bg-surface p-4">
                    <span className="label-mono">{String(i + 1).padStart(2, "0")}</span>
                    <span className="mt-2 block font-display text-xl font-semibold tracking-[-0.02em] text-ink">{step.step}</span>
                    <span className="mt-1 block text-sm leading-snug text-muted">{step.detail}</span>
                  </li>
                ))}
              </ol>
            </Block>
            <Block label="05 · Decisions" title="Key decisions" id="decisions">
              <div className="grid gap-4">
                {cs.decisions.map((d) => (
                  <div key={d.title} className="rounded-2xl border border-line bg-surface p-5">
                    <h3 className="font-medium text-ink">{d.title}</h3>
                    <p className="mt-2 text-base">{d.body}</p>
                  </div>
                ))}
              </div>
            </Block>
            <Block label="06 · Contribution" title="What I did" id="contribution">
              <ul className="space-y-3">
                {cs.contribution.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span className="mt-[0.45em] size-2.5 shrink-0 rounded-[2px] bg-lime ring-1 ring-ink" aria-hidden />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Block>
            <Block label="07 · Stack" title="Verified stack" id="stack">
              <ul className="flex flex-wrap gap-2">
                {project.stack.map((tech) => (
                  <li key={tech} className="rounded-full border border-line px-3 py-1.5 font-mono text-sm text-ink-2">
                    {tech}
                  </li>
                ))}
              </ul>
            </Block>
            <Block label="08 · Reflection" title="What it taught me" id="reflection">
              <p>{cs.reflection}</p>
            </Block>
          </div>

          <Link
            href={`/work/${next.slug}`}
            className="group mt-8 mb-24 flex flex-col gap-3 rounded-3xl border border-line bg-surface p-8 transition-[transform,border-color] duration-300 hover:-translate-y-1 hover:border-line-strong md:flex-row md:items-center md:justify-between md:p-10"
          >
            <span>
              <span className="label-mono">Next case study</span>
              <span className="mt-2 block font-display text-4xl font-bold tracking-[-0.03em]">{next.title}</span>
              <span className="mt-1 block text-muted">{next.kicker}</span>
            </span>
            <ArrowRight className="size-8 transition-transform group-hover:translate-x-2" aria-hidden />
          </Link>
        </div>
      </main>
      <SiteFooter backToTopHref="#main" />
    </>
  );
}
