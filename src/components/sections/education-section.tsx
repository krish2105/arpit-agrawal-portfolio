import { ArrowUpRight } from "lucide-react";
import { certifications, education } from "@/data/portfolio";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { SectionShell } from "./section-shell";

export function EducationSection() {
  return (
    <SectionShell id="education" scene="education">
      <SectionHeading id="education" eyebrow="Education" title="Three stages, one direction." />
      <ol className="divide-y divide-line border-y border-line">
        {education.map((item, i) => (
          <Reveal as="li" key={item.school} delay={i * 70} className="grid gap-2 py-7 md:grid-cols-[11rem_1fr] md:gap-8">
            <p className="label-mono pt-1">
              {item.period}
              <span className="mt-1 block normal-case tracking-normal">{item.location}</span>
            </p>
            <div>
              <h3 className="font-display text-2xl font-semibold tracking-[-0.02em]">{item.credential}</h3>
              <p className="mt-1 text-ink-2">{item.school}</p>
              {item.details && (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {item.details.map((detail) => (
                    <li key={detail} className="rounded-full bg-surface-2 px-3 py-1 font-mono text-[0.72rem] text-ink-2 ring-1 ring-line">
                      {detail}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Reveal>
        ))}
      </ol>

      <Reveal className="mt-16">
        <h3 className="eyebrow">
          <span className="size-2 rounded-[2px] bg-lime ring-1 ring-line" aria-hidden />
          Certifications
        </h3>
        <ul className="mt-6 grid gap-3 sm:grid-cols-3">
          {certifications.map((cert) => (
            <li key={cert.title}>
              <a
                href={cert.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col justify-between gap-6 rounded-2xl border border-line bg-surface p-5 transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-line-strong"
              >
                <span>
                  <span className="label-mono block">{cert.issuer}</span>
                  <span className="mt-2 block font-medium leading-snug">{cert.title}</span>
                </span>
                <span className="inline-flex items-center gap-1 text-sm text-muted transition-colors group-hover:text-ink">
                  View credential <ArrowUpRight className="size-4" aria-hidden />
                  <span className="sr-only">(opens in a new tab)</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </Reveal>
    </SectionShell>
  );
}
