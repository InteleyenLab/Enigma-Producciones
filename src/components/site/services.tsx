"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Lightbulb, Speaker, Flame, Monitor, Layers, Disc3, Sparkles,
  Check, ArrowRight, type LucideIcon,
} from "lucide-react";
import { useLang } from "@/components/lang-provider";
import { Skeleton } from "@/components/ui/skeleton";

interface ServiceDto {
  id: string;
  slug: string;
  nameEs: string;
  nameEn: string;
  descEs: string;
  descEn: string;
  icon: string;
  features: string;
}

const ICONS: Record<string, LucideIcon> = {
  lightbulb: Lightbulb,
  speaker: Speaker,
  flame: Flame,
  monitor: Monitor,
  layers: Layers,
  "disc-3": Disc3,
  sparkles: Sparkles,
};

function Reveal({ children, idx }: { children: React.ReactNode; idx: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay: (idx % 3) * 0.08 }}
      className="h-full"
    >
      {children}
    </motion.div>
  );
}

export function Services({ onWantService }: { onWantService?: (slug: string) => void }) {
  const { lang, t } = useLang();
  const [services, setServices] = useState<ServiceDto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    fetch("/api/services")
      .then((r) => r.json())
      .then((d) => {
        if (alive && Array.isArray(d.services)) setServices(d.services);
      })
      .catch(() => {})
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <section id="servicios" className="py-20 sm:py-28 relative" aria-label={t.services.kicker}>
      <div className="container mx-auto px-4">
        {/* Encabezado */}
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs tracking-[0.3em] uppercase text-gold">{t.services.kicker}</p>
          <h2 className="mt-3 font-display text-3xl sm:text-5xl font-semibold">{t.services.title}</h2>
          <div className="gold-line w-24 mx-auto mt-6" />
          <p className="mt-6 text-foreground/70 leading-relaxed">{t.services.subtitle}</p>
        </div>

        {/* Grid de servicios */}
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {loading &&
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="gold-ring-card rounded-lg bg-card p-6">
                <Skeleton className="h-12 w-12 rounded-full bg-gold/10" />
                <Skeleton className="mt-5 h-5 w-2/3 bg-gold/10" />
                <Skeleton className="mt-3 h-4 w-full bg-gold/5" />
                <Skeleton className="mt-2 h-4 w-5/6 bg-gold/5" />
                <Skeleton className="mt-5 h-4 w-1/2 bg-gold/5" />
              </div>
            ))}

          {!loading &&
            services.map((s, idx) => {
              const Icon = ICONS[s.icon] ?? Sparkles;
              const name = lang === "es" ? s.nameEs : s.nameEn;
              const desc = lang === "es" ? s.descEs : s.descEn;
              const features: string[] = JSON.parse(s.features || "[]");
              return (
                <Reveal key={s.id} idx={idx}>
                  <div className="gold-ring-card group h-full rounded-lg bg-card p-6 flex flex-col transition-transform duration-300 hover:-translate-y-1">
                    <div className="flex items-start justify-between">
                      <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-gold/10 border border-gold/30 text-gold group-hover:bg-gold group-hover:text-[#0b0a08] transition-colors">
                        <Icon className="w-6 h-6" aria-hidden />
                      </span>
                      <span className="font-display text-3xl text-gold/20 font-bold">{String(idx + 1).padStart(2, "0")}</span>
                    </div>
                    <h3 className="mt-5 font-display text-xl font-semibold text-foreground">{name}</h3>
                    <p className="mt-2 text-sm text-foreground/65 leading-relaxed">{desc}</p>
                    <div className="mt-4 pt-4 border-t border-gold/10">
                      <p className="text-[11px] uppercase tracking-[0.2em] text-gold/80">{t.services.included}</p>
                      <ul className="mt-2.5 space-y-1.5">
                        {features.slice(0, 4).map((f) => (
                          <li key={f} className="flex items-center gap-2 text-sm text-foreground/75">
                            <Check className="w-3.5 h-3.5 text-gold shrink-0" aria-hidden />
                            {f}
                          </li>
                        ))}
                      </ul>
                      {features.length > 4 && (
                        <p className="mt-2 text-xs text-muted-foreground italic">+{features.length - 4} más</p>
                      )}
                    </div>
                    <button
                      onClick={() => onWantService?.(s.slug)}
                      className="mt-auto pt-5 inline-flex items-center gap-1.5 text-sm font-medium text-gold hover:text-gold-light transition-colors"
                    >
                      {t.services.cta}
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden />
                    </button>
                  </div>
                </Reveal>
              );
            })}
        </div>
      </div>
    </section>
  );
}
