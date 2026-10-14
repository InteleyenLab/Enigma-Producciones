"use client";

import { motion } from "framer-motion";
import { Stagger, StaggerItem, EASE } from "@/components/site/reveal";

interface Step {
  title: string;
  desc: string;
}

/** Proceso de trabajo: línea de tiempo horizontal (desktop) / vertical (móvil). */
export function ProcessSteps({
  kicker,
  title,
  steps,
}: {
  kicker: string;
  title: string;
  steps: readonly Step[];
}) {
  return (
    <section className="container mx-auto px-4 py-20 sm:py-24">
      <div className="mx-auto mb-14 max-w-3xl text-center">
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: EASE }}
          className="flex items-center justify-center gap-3 text-[11px] font-medium uppercase tracking-[0.32em] text-gold"
        >
          <span className="inline-block h-px w-8 bg-gold/60" aria-hidden />
          {kicker}
          <span className="inline-block h-px w-8 bg-gold/60" aria-hidden />
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 22, filter: "blur(6px)" }}
          whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.08, ease: EASE }}
          className="mt-4 font-display text-3xl font-semibold sm:text-4xl"
        >
          {title}
        </motion.h2>
      </div>

      <Stagger className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
        {/* línea dorada conectora (solo desktop) */}
        <div className="absolute left-0 right-0 top-5 hidden h-px bg-gradient-to-r from-transparent via-gold/35 to-transparent lg:block" aria-hidden />
        {steps.map((s, i) => (
          <StaggerItem key={i} className="relative">
            <div className="group flex flex-col items-start">
              <div className="relative z-10 mb-5 flex h-10 w-10 items-center justify-center rounded-full border border-gold/50 bg-background font-display text-sm font-semibold text-gold shadow-[0_0_24px_rgba(201,162,39,0.18)] transition-all duration-300 group-hover:bg-gold group-hover:text-ink">
                {i + 1}
              </div>
              <h3 className="font-display text-lg font-medium leading-snug">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-foreground/60">{s.desc}</p>
            </div>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}
