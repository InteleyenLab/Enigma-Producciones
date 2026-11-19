"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/components/lang-provider";
import { StatCounter } from "@/components/site/stat-counter";
import { EASE } from "@/components/site/reveal";

/** Hero del home: foto limpia con parallax sutil, sin efectos cargados. */
export function HomeHero() {
  const { t, lang } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);

  return (
    <section ref={ref} className="relative flex min-h-[100svh] flex-col overflow-hidden">
      {/* Fondo con parallax sutil */}
      <motion.div style={{ y }} className="absolute inset-0 -z-10">
        <Image
          src="/images/hero/hero-main.jpg"
          alt="ENIGMA Producciones — Producción técnica de eventos Cartagena"
          fill
          priority
          quality={75}
          className="object-cover"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 1920px"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0b0a08]/78 via-[#0b0a08]/45 to-[#0b0a08]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(11,10,8,0.55)_100%)]" />
      </motion.div>

      {/* Contenido principal (LCP optimizado para SSR inmediato sin opacidad cero) */}
      <div
        className="container mx-auto flex flex-1 flex-col items-center justify-center px-4 pt-28 pb-16 text-center"
      >
        <h1 className="max-w-4xl font-display text-[2.7rem] leading-[1.05] font-semibold text-scene-fg sm:text-6xl lg:text-7xl">
          <span className="block">
            {t.hero.title1}{" "}
            <span className="text-gradient-gold on-scene">{t.hero.title2}</span>
          </span>
          {t.hero.title3 && <span className="block">{t.hero.title3}</span>}
        </h1>

        <p className="mt-6 max-w-2xl text-base leading-relaxed text-scene-fg/80 sm:text-lg">
          {t.hero.subtitle}
        </p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2, ease: EASE }}
          className="mt-9 flex flex-col items-center gap-3 sm:flex-row"
        >
          <Button
            asChild
            size="lg"
            className="h-12 rounded-full bg-gold px-8 text-ink font-semibold shadow-[0_6px_30px_rgba(201,162,39,0.35)] transition-transform duration-150 hover:bg-gold-light hover:shadow-[0_6px_36px_rgba(201,162,39,0.5)] active:scale-[0.98]"
          >
            <Link href="/cotizador">
              {t.hero.ctaPrimary}
              <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-12 rounded-full border-scene-fg/25 bg-[#0b0a08]/30 px-8 text-scene-fg backdrop-blur-sm transition-transform duration-150 hover:border-gold/60 hover:text-gold active:scale-[0.98]"
          >
            <Link href="/servicios">{t.hero.ctaSecondary}</Link>
          </Button>
        </motion.div>
      </div>

      {/* Stats strip */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.85, ease: EASE }}
        className="relative z-10 border-t border-gold/15 bg-[#0b0a08]/55 backdrop-blur-md"
      >
        <div className="container mx-auto grid grid-cols-1 gap-6 px-4 py-7 sm:grid-cols-3">
          <StatCounter value={300} suffix="+" label={t.hero.stat1} compact onScene />
          <StatCounter value={6} suffix="" label={t.hero.stat2} compact onScene />
          <StatCounter value={24} suffix="h" label={t.hero.stat3} compact onScene />
        </div>
      </motion.div>
    </section>
  );
}
