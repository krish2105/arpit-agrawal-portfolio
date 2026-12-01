import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main id="main" className="shell flex min-h-dvh flex-col items-start justify-center gap-6 py-24">
      <p className="eyebrow">
        <span className="size-2 rounded-[2px] bg-lime ring-1 ring-line" aria-hidden />
        404
      </p>
      <h1 className="font-display text-title font-bold tracking-[-0.03em]">This page isn’t part of the map.</h1>
      <p className="max-w-md text-lg text-ink-2">The link may be old or mistyped. Everything lives on the home page.</p>
      <Link href="/" className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 font-medium text-bg">
        <ArrowLeft className="size-4" aria-hidden /> Back to home
      </Link>
    </main>
  );
}
