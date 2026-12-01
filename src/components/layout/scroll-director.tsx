"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import type { ProjectSlug } from "@/data/portfolio";
import { osPrefersReducedMotion, readMotion, readTheme, storedMotion } from "@/lib/preferences";
import { sceneStore, type SceneSection } from "@/lib/scene-store";
import { useMotionPref } from "@/lib/use-preferences";

/** Shared handle so the mobile menu can pause smooth scrolling while it is open. */
export const scrollApi: { lenis: Lenis | null } = { lenis: null };

const HEADER_OFFSET = 72;

/**
 * One scroll listener for the whole page. It drives:
 *  - Lenis smooth scrolling (only when motion is allowed)
 *  - the header progress bar
 *  - which section / project the 3D scene should show
 *  - accessible in-page anchor navigation (focus moves to the target section)
 */
export function ScrollDirector() {
  const motion = useMotionPref();

  // Keep the scene store and OS preference in sync with <html data-*>.
  useEffect(() => {
    const sync = () =>
      sceneStore.set({ theme: readTheme(), reducedMotion: readMotion() === "reduce" });
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onOsChange = () => {
      if (storedMotion() === null) {
        document.documentElement.dataset.motion = osPrefersReducedMotion() ? "reduce" : "full";
        window.dispatchEvent(new CustomEvent("aa:preferences"));
      }
    };
    sync();
    window.addEventListener("aa:preferences", sync);
    media.addEventListener("change", onOsChange);
    return () => {
      window.removeEventListener("aa:preferences", sync);
      media.removeEventListener("change", onOsChange);
    };
  }, []);

  // Smooth scroll, only when the visitor has not asked for reduced motion.
  useEffect(() => {
    if (motion === "reduce") return;
    const lenis = new Lenis({ lerp: 0.11, smoothWheel: true, autoRaf: true });
    scrollApi.lenis = lenis;
    return () => {
      lenis.destroy();
      scrollApi.lenis = null;
    };
  }, [motion]);

  // Anchor links: smooth (or instant) scroll, then move focus for keyboard users.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey) return;
      const anchor = (event.target as Element | null)?.closest?.("a[href^='#']");
      if (!anchor) return;
      const hash = anchor.getAttribute("href") ?? "";
      const target = hash === "#top" ? document.body : document.getElementById(hash.slice(1));
      if (!target) return;
      event.preventDefault();
      const focusTarget = () => {
        const el = hash === "#top" ? document.getElementById("main") : target;
        if (!el) return;
        if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
        el.focus({ preventScroll: true });
      };
      if (scrollApi.lenis) {
        scrollApi.lenis.scrollTo(hash === "#top" ? 0 : target, {
          offset: -HEADER_OFFSET,
          duration: 1.2,
          onComplete: focusTarget,
        });
      } else {
        if (hash === "#top") window.scrollTo({ top: 0 });
        else target.scrollIntoView({ block: "start" });
        focusTarget();
      }
      history.replaceState(null, "", hash === "#top" ? window.location.pathname : hash);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // Section + progress tracking.
  useEffect(() => {
    let frame = 0;
    const sections = () => Array.from(document.querySelectorAll<HTMLElement>("[data-section]"));
    const projectCards = () => Array.from(document.querySelectorAll<HTMLElement>("[data-project]"));

    const measure = () => {
      frame = 0;
      const vh = window.innerHeight;
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - vh);
      const progress = Math.min(1, Math.max(0, window.scrollY / max));

      const bar = document.getElementById("scroll-progress");
      if (bar) bar.style.transform = `scaleX(${progress})`;

      const probe = vh * 0.45;
      let current: SceneSection = "hero";
      for (const el of sections()) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= probe && rect.bottom > probe) {
          current = el.dataset.section as SceneSection;
          break;
        }
      }

      let project: ProjectSlug | undefined;
      let best = Infinity;
      for (const card of projectCards()) {
        const rect = card.getBoundingClientRect();
        const distance = Math.abs(rect.top + rect.height / 2 - vh * 0.5);
        if (distance < best) {
          best = distance;
          project = card.dataset.project as ProjectSlug;
        }
      }

      const hero = document.getElementById("top");
      const heroExit = hero
        ? Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / (hero.offsetHeight * 0.6)))
        : 1;

      // A visible [data-stage] inside the active section anchors the 3D form (small screens).
      const stage = document.querySelector<HTMLElement>(`[data-section="${current}"] [data-stage]`);
      const stageRect = stage && stage.offsetParent !== null ? stage.getBoundingClientRect() : null;
      const vw = window.innerWidth;
      const column =
        document.querySelector<HTMLElement>(`[data-section="${current}"] [data-content-column]`) ??
        document.querySelector<HTMLElement>("[data-content-column]");
      const columnRight = column ? column.getBoundingClientRect().right : vw * 0.6;

      sceneStore.set({
        section: current,
        pageProgress: progress,
        heroExit,
        ...(project ? { project } : {}),
        hasStage: Boolean(stageRect && stageRect.height > 0),
        stageX: stageRect ? (stageRect.left + stageRect.width / 2) / vw - 0.5 : 0,
        stageY: stageRect ? 0.5 - (stageRect.top + stageRect.height / 2) / vh : 0,
        stageH: stageRect ? stageRect.height / vh : 0,
        freeLeft: Math.min(0.9, (columnRight + 32) / vw),
        freeRight: (vw - Math.max(24, vw * 0.025)) / vw,
      });
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return null;
}
