"use client";

import { Reveal } from "@/components/site/reveal";

/** Encabezado de sección estándar: kicker dorado + título + subtítulo. */
export function SectionHeading({
  kicker,
  title,
  gold,
  subtitle,
  align = "center",
}: {
  kicker: string;
  title: string;
  gold?: string;
  subtitle?: string;
  align?: "center" | "left";
}) {
  const alignCls = align === "center" ? "mx-auto text-center items-center" : "text-left items-start";
  return (
    <div className={`flex max-w-3xl flex-col ${alignCls}`}>
      <Reveal>
        <p className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.32em] text-gold">
          <span className="inline-block h-px w-8 bg-gold/60" aria-hidden />
          {kicker}
          {align === "center" && <span className="inline-block h-px w-8 bg-gold/60" aria-hidden />}
        </p>
      </Reveal>
      <Reveal delay={0.08}>
        <h2 className="mt-4 font-display text-3xl font-semibold leading-tight sm:text-4xl lg:text-[2.75rem]">
          {title} {gold && <span className="text-gradient-gold">{gold}</span>}
        </h2>
      </Reveal>
      {subtitle && (
        <Reveal delay={0.16}>
          <p className="mt-4 text-base leading-relaxed text-foreground/70 sm:text-lg">{subtitle}</p>
        </Reveal>
      )}
    </div>
  );
}
