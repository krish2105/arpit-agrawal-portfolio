"use client";

import { Moon, Pause, Play, Sun } from "lucide-react";
import { writeMotion, writeTheme } from "@/lib/preferences";
import { useMotionPref, useTheme } from "@/lib/use-preferences";
import { cn } from "@/lib/utils";

const base =
  "inline-flex size-10 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-line-strong hover:bg-surface-2";

export function ThemeToggle({ className }: { className?: string }) {
  const theme = useTheme();
  const dark = theme === "dark";
  return (
    <button
      type="button"
      className={cn(base, className)}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      title={dark ? "Light theme" : "Dark theme"}
      onClick={() => writeTheme(dark ? "light" : "dark")}
      data-testid="theme-toggle"
    >
      {dark ? <Sun className="size-4" aria-hidden /> : <Moon className="size-4" aria-hidden />}
    </button>
  );
}

export function MotionToggle({ className }: { className?: string }) {
  const motion = useMotionPref();
  const reduced = motion === "reduce";
  return (
    <button
      type="button"
      className={cn(base, className)}
      aria-pressed={reduced}
      aria-label="Reduce motion"
      title={reduced ? "Motion reduced — select to allow motion" : "Reduce motion"}
      onClick={() => writeMotion(reduced ? "full" : "reduce")}
      data-testid="motion-toggle"
    >
      {reduced ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
    </button>
  );
}
