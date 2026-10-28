"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, animate, motion } from "framer-motion";

/** Contador animado fluido que cuenta hacia arriba al entrar en viewport. */
export function StatCounter({
  value,
  prefix = "",
  suffix = "",
  label,
  compact = false,
  onScene = false,
  badgeMode = false,
  className = "",
  duration = 2.0,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  label?: string;
  compact?: boolean;
  /** true cuando el contador va sobre una escena fotográfica oscura (hero) */
  onScene?: boolean;
  /** true para badges flotantes compactos como el del home */
  badgeMode?: boolean;
  className?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -40px 0px" });
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    // Si entra en vista, animamos desde 0 hacia el valor real para el efecto visual
    if (inView) {
      setDisplay(0);
      const controls = animate(0, value, {
        duration,
        ease: [0.16, 1, 0.3, 1],
        onUpdate: (v) => setDisplay(Math.round(v)),
      });
      return () => controls.stop();
    }
  }, [inView, value, duration]);

  if (badgeMode) {
    return (
      <div ref={ref} className={className}>
        <motion.p
          initial={{ opacity: 0, scale: 0.9 }}
          animate={inView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="font-display text-2xl font-semibold text-gradient-gold"
        >
          {prefix}
          {display.toLocaleString("es-CO")}
          {suffix}
        </motion.p>
        {label && (
          <p className="text-xs uppercase tracking-[0.2em] text-foreground/60">{label}</p>
        )}
      </div>
    );
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 16 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className={`text-center ${className}`}
    >
      <p
        className={`font-display font-semibold text-gradient-gold ${onScene ? "on-scene" : ""} ${compact ? "text-3xl sm:text-4xl" : "text-4xl sm:text-5xl"}`}
      >
        {prefix}
        {display.toLocaleString("es-CO")}
        {suffix}
      </p>
      {label && (
        <p className={`mt-2 text-xs uppercase tracking-[0.22em] ${onScene ? "text-scene-fg/70" : "text-foreground/60"}`}>
          {label}
        </p>
      )}
    </motion.div>
  );
}
