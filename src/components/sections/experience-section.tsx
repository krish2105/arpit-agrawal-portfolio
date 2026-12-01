import { experience } from "@/data/portfolio";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { SectionShell } from "./section-shell";

export function ExperienceSection() {
  return (
    <SectionShell id="experience" scene="experience">
      <SectionHeading id="experience" eyebrow="Experience" title="Where I’ve built so far." />
      <ol className="relative border-l border-line">
        {experience.map((job, i) => (
          <Reveal as="li" key={job.company} delay={i * 80} className="relative pb-14 pl-8 last:pb-0 md:pl-12">
            <span
              className="absolute top-1.5 -left-[7px] size-3.5 rounded-[3px] border border-ink bg-lime"
              aria-hidden
            />
            <p className="label-mono">
              {job.period}
              {job.location ? ` · ${job.location}` : ""}
            </p>
            <h3 className="mt-3 font-display text-2xl font-semibold tracking-[-0.02em] md:text-3xl">{job.role}</h3>
            <p className="mt-1 text-ink-2">{job.company}</p>
            <ul className="mt-5 space-y-3">
              {job.points.map((point) => (
                <li key={point} className="flex gap-3 leading-relaxed text-ink-2">
                  <span className="mt-[0.7em] h-px w-4 shrink-0 bg-line-strong" aria-hidden />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </ol>
    </SectionShell>
  );
}
