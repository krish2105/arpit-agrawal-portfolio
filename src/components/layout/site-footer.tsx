import { ArrowUp } from "lucide-react";
import { person } from "@/data/portfolio";

export function SiteFooter({ backToTopHref = "#top" }: { backToTopHref?: string }) {
  return (
    <footer className="relative z-10 border-t border-line">
      <div className="shell flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-display text-lg font-semibold tracking-[-0.02em]">{person.name}</p>
          <p className="mt-1 text-sm text-muted">AI, data and software engineering · {person.location}</p>
        </div>
        <p className="max-w-sm text-sm text-muted">
          Designed and built with Next.js, React Three Fiber and Three.js. The 3D is generated in code, with no stock
          models.
        </p>
        <a
          href={backToTopHref}
          className="inline-flex w-fit items-center gap-2 rounded-full border border-line-strong px-4 py-2.5 text-sm font-medium transition-colors hover:bg-surface-2"
        >
          <ArrowUp className="size-4" aria-hidden /> Back to top
        </a>
      </div>
    </footer>
  );
}
