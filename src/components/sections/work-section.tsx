import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { projects, type Project } from "@/data/portfolio";
import { ProjectArt } from "@/components/ui/project-art";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { cn } from "@/lib/utils";
import { SectionShell } from "./section-shell";

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const warm = project.slug === "kosa-ki-kala";
  return (
    <article
      data-project={project.slug}
      aria-labelledby={`project-${project.slug}`}
      className={cn(
        "group relative overflow-hidden rounded-3xl border border-line transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-[0_24px_60px_-30px_rgb(0_0_0/0.35)]",
        warm ? "bg-warm" : "bg-surface",
      )}
    >
      <div className={cn("border-b border-line p-5 md:p-7", warm ? "" : "grid-paper")}>
        <ProjectArt slug={project.slug} className="mx-auto h-auto w-full max-w-md" />
      </div>
      <div className="p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="label-mono">{project.context}</p>
          <p className="label-mono" aria-label={`Project ${index + 1} of ${projects.length}`}>
            {String(index + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
          </p>
        </div>
        <h3 id={`project-${project.slug}`} className="mt-4 font-display text-3xl font-bold tracking-[-0.03em] md:text-4xl">
          {project.title}
          <span className="ml-3 align-middle font-sans text-base font-normal tracking-normal text-muted">
            {project.kicker}
          </span>
        </h3>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink-2">{project.summary}</p>

        <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-line py-4 text-sm">
          <div>
            <dt className="label-mono">Role</dt>
            <dd className="mt-1 font-medium">{project.role}</dd>
          </div>
          <div>
            <dt className="label-mono">Status</dt>
            <dd className="mt-1">{project.status}</dd>
          </div>
        </dl>

        <ul className="mt-5 flex flex-wrap gap-2" aria-label={`${project.title} stack`}>
          {project.stack.map((tech) => (
            <li key={tech} className="rounded-full border border-line px-3 py-1 font-mono text-[0.72rem] text-ink-2">
              {tech}
            </li>
          ))}
        </ul>

        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link
            href={`/work/${project.slug}`}
            aria-label={`View case study: ${project.title}`}
            className="group/link inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 font-medium text-bg transition-transform hover:-translate-y-0.5"
          >
            View case study
            <ArrowRight className="size-4 transition-transform group-hover/link:translate-x-1" aria-hidden />
          </Link>
          {project.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium"
            >
              <span className="link-underline">
                {link.label}
                <span className="sr-only"> for {project.title} on GitHub (opens in a new tab)</span>
              </span>
              <ArrowUpRight className="size-4" aria-hidden />
            </a>
          ))}
        </div>
      </div>
    </article>
  );
}

export function WorkSection() {
  return (
    <SectionShell id="work" scene="work">
      <SectionHeading
        id="work"
        eyebrow="Selected work"
        title="Three builds, three kinds of problem."
        intro="An evidence-first AI assistant, a citation-checking research tool and a working storefront. Each one started from a different question."
      />
      <div className="flex flex-col gap-10 lg:gap-[22vh]">
        {projects.map((project, i) => (
          <Reveal key={project.slug}>
            <ProjectCard project={project} index={i} />
          </Reveal>
        ))}
      </div>
    </SectionShell>
  );
}
