"use client";

import { useEffect } from "react";
import { readMotion } from "@/lib/preferences";

/** One IntersectionObserver for every [data-reveal] block on the page. */
export function RevealObserver() {
  useEffect(() => {
    if (readMotion() === "reduce") return;
    const blocks = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal='']"));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.reveal = "in";
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    for (const block of blocks) {
      const rect = block.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92) continue; // already on screen: never hide it
      block.dataset.reveal = "pending";
      observer.observe(block);
    }
    return () => {
      observer.disconnect();
      blocks.forEach((block) => {
        if (block.dataset.reveal === "pending") block.dataset.reveal = "";
      });
    };
  }, []);
  return null;
}
