"use client";

import { Sparkle } from "lucide-react";

/** Marquee infinito de tipos de evento con separadores dorados. */
export function Marquee({ items }: { items: readonly string[] }) {
  const doubled = [...items, ...items];
  return (
    <div className="relative overflow-hidden border-y border-gold/15 bg-[#0d0c09] py-5" aria-hidden>
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-[#0b0a08] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-[#0b0a08] to-transparent" />
      <div className="flex w-max animate-marquee items-center gap-8">
        {doubled.map((it, i) => (
          <span key={i} className="flex items-center gap-8 whitespace-nowrap">
            <span className="font-display text-lg tracking-[0.14em] text-foreground/55 uppercase">{it}</span>
            <Sparkle className="h-3.5 w-3.5 text-gold/70" aria-hidden />
          </span>
        ))}
      </div>
    </div>
  );
}
