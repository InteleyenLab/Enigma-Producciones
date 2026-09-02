"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, animate } from "framer-motion";

/** Contador animado que arranca al entrar en viewport. */
export function StatCounter({
  value,
  suffix = "",
  label,
  compact = false,
  onScene = false,
}: {
  value: number;
  suffix?: string;
  label: string;
  compact?: boolean;
  /** true cuando el contador va sobre una escena fotográfica oscura (hero) */
  onScene?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration: 1.8,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, value]);

  return (
    <div ref={ref} className="text-center">
      <p
        className={`font-display font-semibold text-gradient-gold ${onScene ? "on-scene" : ""} ${compact ? "text-3xl sm:text-4xl" : "text-4xl sm:text-5xl"}`}
      >
        {display}
        {suffix}
      </p>
      <p className={`mt-2 text-xs uppercase tracking-[0.22em] ${onScene ? "text-scene-fg/70" : "text-foreground/60"}`}>
        {label}
      </p>
    </div>
  );
}
