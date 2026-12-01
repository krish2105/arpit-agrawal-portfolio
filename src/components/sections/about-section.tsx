import { education, person } from "@/data/portfolio";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { SectionShell } from "./section-shell";

function MarkedText({ text, mark }: { text: string; mark: string }) {
  const [before, after] = text.split(mark);
  return (
    <>
      {before}
      <span className="marker">{mark}</span>
      {after}
    </>
  );
}

export function AboutSection() {
  const [masters, bachelors] = education;
  const facts = [
    { label: "Now", value: `${masters.credential}`, meta: `${masters.school} · ${masters.period}` },
    {
      label: "Foundation",
      value: bachelors.credential,
      meta: `${bachelors.period} · ${bachelors.details?.join(" · ")}`,
    },
    { label: "Drawn to", value: "AI/ML, data analytics, web applications and automation", meta: "Where I spend my building time" },
    { label: "Bias", value: "Useful, explainable, reliable systems", meta: "What I optimise for" },
  ];
  return (
    <SectionShell id="about" scene="about">
      <SectionHeading id="about" eyebrow="About" title="Engineering foundations, a business lens." />
      {/* Small screens: the particle portrait forms here. */}
      <div data-stage aria-hidden="true" className="mx-auto -mt-4 mb-8 aspect-[4/5] w-full max-w-[17rem] lg:hidden" />
      <Reveal>
        <p className="font-display text-lead font-semibold tracking-[-0.02em] text-pretty">
          <MarkedText text={person.bio} mark={person.bioMarked} />
        </p>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-2">
          My engineering degree specialised in AI & ML with honours in software development. Now, through a Master of
          Artificial Intelligence in Business in Dubai, I’m adding the product and business context that decides
          whether a technical idea is actually worth building. {person.principle}
        </p>
      </Reveal>
      <dl className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
        {facts.map((fact, i) => (
          <Reveal key={fact.label} delay={i * 70} className="bg-surface p-5 md:p-6">
            <dt className="label-mono">{fact.label}</dt>
            <dd className="mt-2 font-medium leading-snug">{fact.value}</dd>
            <dd className="mt-1 text-sm text-muted">{fact.meta}</dd>
          </Reveal>
        ))}
      </dl>
    </SectionShell>
  );
}
