import type { ReactNode } from "react";
import type { SceneSection } from "@/lib/scene-store";
import { cn } from "@/lib/utils";

type Props = {
  id: string;
  scene: SceneSection;
  children: ReactNode;
  className?: string;
};

/**
 * Every home-page section: a labelled landmark that also tells the 3D scene which form to show.
 * Content sits in the left column on large screens; the right column is the scene's stage.
 */
export function SectionShell({ id, scene, children, className }: Props) {
  return (
    <section
      id={id}
      data-section={scene}
      aria-labelledby={`${id}-title`}
      className={cn("relative z-10 py-24 md:py-32 lg:py-40", className)}
    >
      <div className="shell">
        <div className="lg:w-[60%] xl:w-[58%]" data-content-column>
          {children}
        </div>
      </div>
    </section>
  );
}
