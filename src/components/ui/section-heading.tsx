import type { ReactNode } from "react";
import { Reveal } from "./reveal";

type Props = { eyebrow: string; title: ReactNode; intro?: ReactNode; id: string };

export function SectionHeading({ eyebrow, title, intro, id }: Props) {
  return (
    <Reveal className="mb-12 max-w-3xl md:mb-16">
      <p className="eyebrow">
        <span className="size-2 rounded-[2px] bg-lime ring-1 ring-line" aria-hidden />
        {eyebrow}
      </p>
      <h2 id={`${id}-title`} className="mt-5 font-display text-title font-bold tracking-[-0.03em] text-balance">
        {title}
      </h2>
      {intro && <div className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-2">{intro}</div>}
    </Reveal>
  );
}
