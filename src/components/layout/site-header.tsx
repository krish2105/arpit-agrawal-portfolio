"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { navItems, person } from "@/data/portfolio";
import { sceneStore } from "@/lib/scene-store";
import { cn } from "@/lib/utils";
import { MotionToggle, ThemeToggle } from "@/components/ui/preference-toggles";
import { scrollApi } from "./scroll-director";

type Props = { variant?: "home" | "page" };

export function SiteHeader({ variant = "home" }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string>("");
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const href = (id: string) => (variant === "home" ? `#${id}` : `/#${id}`);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const unsubscribe = sceneStore.subscribe((s) =>
      setActive(s.section === "beyond" ? "education" : s.section),
    );
    return () => {
      window.removeEventListener("scroll", onScroll);
      unsubscribe();
    };
  }, []);

  const close = useCallback((restoreFocus = true) => {
    setOpen(false);
    scrollApi.lenis?.start();
    if (restoreFocus) menuButton.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    scrollApi.lenis?.stop();
    const root = sheet.current;
    root?.querySelector<HTMLElement>("a,button")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key !== "Tab" || !root) return;
      const items = Array.from(root.querySelectorAll<HTMLElement>("a,button"));
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onResize = () => desktop.matches && close(false);
    desktop.addEventListener("change", onResize);
    return () => {
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
    };
  }, [open, close]);

  return (
    <>
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300",
        scrolled || open
          ? "border-b border-line bg-[var(--header-bg)] backdrop-blur-md"
          : "border-b border-transparent",
      )}
    >
      <div className="shell flex h-16 items-center justify-between gap-4">
        <Link
          href={variant === "home" ? "#top" : "/"}
          className="group flex items-center gap-3 rounded-md"
          aria-label={`${person.name} — home`}
        >
          <span className="grid size-9 place-items-center rounded-lg bg-lime font-display text-sm font-bold tracking-tight text-on-lime ring-1 ring-line transition-transform duration-300 group-hover:-rotate-6">
            {person.initials}
          </span>
          <span className="hidden font-mono text-[0.72rem] uppercase tracking-[0.14em] text-muted sm:inline">
            {person.name}
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {navItems.map((item) => (
              <li key={item.id}>
                <a
                  href={href(item.id)}
                  aria-current={active === item.id ? "true" : undefined}
                  className={cn(
                    "relative block rounded-full px-3 py-2 font-mono text-[0.72rem] uppercase tracking-[0.12em] transition-colors",
                    active === item.id ? "text-ink" : "text-muted hover:text-ink",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "absolute inset-0 -z-10 rounded-full bg-surface-2 ring-1 ring-line transition-[opacity,transform] duration-300",
                      active === item.id ? "scale-100 opacity-100" : "scale-90 opacity-0",
                    )}
                  />
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <MotionToggle className="hidden sm:inline-flex" />
          <ThemeToggle />
          <a
            href={href("contact")}
            className="hidden items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-sm font-medium text-bg transition-transform hover:-translate-y-0.5 md:inline-flex"
          >
            Let’s talk <ArrowUpRight className="size-4" aria-hidden />
          </a>
          <button
            ref={menuButton}
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-full border border-line text-ink lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => (open ? close() : setOpen(true))}
            data-testid="menu-button"
          >
            {open ? <X className="size-4" aria-hidden /> : <Menu className="size-4" aria-hidden />}
          </button>
        </div>
      </div>
      <div className="h-[2px] w-full overflow-hidden" aria-hidden>
        <div
          id="scroll-progress"
          className="h-full origin-left scale-x-0 bg-lime will-change-transform"
        />
      </div>
    </header>

      {/* Rendered outside <header>: its backdrop-filter would otherwise trap position:fixed. */}
      {open && (
        <div
          ref={sheet}
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          className="fixed inset-x-0 top-[66px] bottom-0 z-40 overflow-y-auto bg-bg lg:hidden"
        >
          <nav aria-label="Mobile" className="shell flex flex-col gap-1 py-6">
            {navItems.map((item, index) => (
              <a
                key={item.id}
                href={href(item.id)}
                onClick={() => close(false)}
                className="flex items-baseline justify-between border-b border-line py-4 font-display text-3xl font-semibold tracking-tight"
              >
                {item.label}
                <span className="label-mono">{String(index + 1).padStart(2, "0")}</span>
              </a>
            ))}
            <div className="mt-6 flex items-center gap-3">
              <MotionToggle />
              <span className="text-sm text-muted">Reduce motion</span>
            </div>
            <a
              href={`mailto:${person.email}`}
              className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-lime px-5 py-3 font-medium text-on-lime"
            >
              {person.email} <ArrowUpRight className="size-4" aria-hidden />
            </a>
          </nav>
        </div>
      )}
    </>
  );
}
