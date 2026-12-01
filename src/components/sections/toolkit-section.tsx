"use client";

import { useEffect, useState } from "react";
import { skillGroups } from "@/data/portfolio";
import { sceneStore } from "@/lib/scene-store";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { SectionShell } from "./section-shell";

export function ToolkitSection() {
  const [selected, setSelected] = useState(-1);
  const [preview, setPreview] = useState(-1);
  const active = preview >= 0 ? preview : selected;

  useEffect(() => {
    sceneStore.set({ skillGroup: active });
  }, [active]);

  return (
    <SectionShell id="toolkit" scene="toolkit">
      <SectionHeading
        id="toolkit"
        eyebrow="Toolkit"
        title="Tools I reach for, grouped by the job."
        intro="Six groups and no proficiency bars. Select a group to light up its cluster in the constellation."
      />
      <div data-stage aria-hidden="true" className="mx-auto -mt-4 mb-6 aspect-[4/3] w-full max-w-sm lg:hidden" />
      <ul className="grid gap-3 sm:grid-cols-2" aria-label="Skill groups">
        {skillGroups.map((group, i) => {
          const on = selected === i;
          return (
            <Reveal as="li" key={group.id} delay={i * 50}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => setSelected(on ? -1 : i)}
                onMouseEnter={() => setPreview(i)}
                onMouseLeave={() => setPreview(-1)}
                onFocus={() => setPreview(i)}
                onBlur={() => setPreview(-1)}
                className={cn(
                  "h-full w-full rounded-2xl border p-5 text-left transition-[background-color,border-color,transform] duration-300 hover:-translate-y-0.5",
                  on ? "border-ink bg-lime text-on-lime" : "border-line bg-surface hover:border-line-strong",
                )}
                data-testid={`skill-group-${group.id}`}
              >
                <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <span className="font-display text-xl font-semibold tracking-[-0.02em]">{group.label}</span>
                  <span className={cn("font-mono text-[0.72rem] whitespace-nowrap", on ? "text-on-lime" : "text-muted")}>
                    {group.skills.length} tools
                  </span>
                </span>
                <span className="mt-4 flex flex-wrap gap-1.5">
                  {group.skills.map((skill) => (
                    <span
                      key={skill}
                      className={cn(
                        "rounded-full border px-2.5 py-1 font-mono text-[0.72rem]",
                        on ? "border-on-lime/30 text-on-lime" : "border-line text-ink-2",
                      )}
                    >
                      {skill}
                    </span>
                  ))}
                </span>
              </button>
            </Reveal>
          );
        })}
      </ul>
    </SectionShell>
  );
}
