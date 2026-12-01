"use client";

import { useState } from "react";
import { beyondCode, type BeyondShape } from "@/data/portfolio";
import { sceneStore } from "@/lib/scene-store";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { SectionShell } from "./section-shell";

export function BeyondSection() {
  const [active, setActive] = useState<BeyondShape>(beyondCode[0].id);

  const choose = (id: BeyondShape) => {
    setActive(id);
    sceneStore.set({ beyond: id });
  };

  return (
    <SectionShell id="beyond" scene="beyond">
      <SectionHeading
        id="beyond"
        eyebrow="Beyond code"
        title="Discipline, practice, curiosity."
        intro="Pick one and the particles take its shape."
      />
      <div data-stage aria-hidden="true" className="mx-auto -mt-4 mb-6 aspect-[4/3] w-full max-w-sm lg:hidden" />
      <ul className="grid gap-3" aria-label="Achievements and interests">
        {beyondCode.map((item, i) => {
          const on = active === item.id;
          return (
            <Reveal as="li" key={item.id} delay={i * 60}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => choose(item.id)}
                className={cn(
                  "grid w-full gap-1 rounded-2xl border p-5 text-left transition-[background-color,border-color] duration-300 md:grid-cols-[1fr_auto] md:items-baseline md:gap-6 md:p-6",
                  on ? "border-ink bg-lime text-on-lime" : "border-line bg-surface hover:border-line-strong",
                )}
                data-testid={`beyond-${item.id}`}
              >
                <span className="font-display text-2xl font-semibold tracking-[-0.02em]">{item.title}</span>
                <span className={cn("font-mono text-[0.72rem] uppercase tracking-[0.12em] md:text-right", on ? "text-on-lime" : "text-muted")}>
                  {item.label}
                </span>
                <span className={cn("leading-relaxed md:col-span-2", on ? "text-on-lime" : "text-ink-2")}>{item.body}</span>
              </button>
            </Reveal>
          );
        })}
      </ul>
    </SectionShell>
  );
}
