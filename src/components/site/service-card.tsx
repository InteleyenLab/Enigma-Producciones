"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import type { ServiceRich } from "@/lib/services-data";
import { pick } from "@/lib/services-data";
import type { Lang } from "@/lib/i18n";
import { EASE } from "@/components/site/reveal";

export const SERVICE_ICONS = {
  lightbulb: undefined,
} as const;
/** Tarjeta rica de servicio con imagen, ícono, tagline y features clave. */
export function ServiceCard({
  service,
  lang,
  labels,
}: {
  service: ServiceRich;
  lang: Lang;
  labels: { detail: string; included: string };
}) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.99 }}
      transition={{ duration: 0.25, ease: EASE }}
      className="gold-ring-card group relative flex h-full flex-col overflow-hidden rounded-2xl bg-card"
    >
      <Link href={`/servicios/${service.slug}`} className="flex h-full flex-col" aria-label={pick(service.tagline, lang)}>
        <div className="relative h-52 overflow-hidden">
          <Image
            src={service.image}
            alt={pick(service.tagline, lang)}
            fill
            sizes="(max-width:768px) 100vw, 33vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card via-card/20 to-transparent" />
        </div>
        <div className="flex flex-1 flex-col p-6 pt-2">
          <h3 className="font-display text-xl font-semibold tracking-wide transition-colors group-hover:text-gold">
            {pick(service.name, lang)}
          </h3>
          <p className="mt-1 text-sm text-gold/80">{pick(service.tagline, lang)}</p>
          <p className="mt-2 flex-1 text-sm leading-relaxed text-foreground/75">{pick(service.short, lang)}</p>
          <ul className="mt-4 space-y-1.5">
            {service.features.slice(0, 3).map((f, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-foreground/60">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" aria-hidden />
                {pick(f, lang)}
              </li>
            ))}
          </ul>
          <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-gold">
            {labels.detail}
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" aria-hidden />
          </span>
        </div>
      </Link>
    </motion.div>
  );
}
