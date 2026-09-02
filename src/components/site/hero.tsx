"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Sparkles, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/components/lang-provider";

export function Hero() {
  const { t } = useLang();

  const go = (sel: string) => document.querySelector(sel)?.scrollIntoView({ behavior: "smooth" });

  return (
    <section className="relative min-h-[100svh] flex items-center overflow-hidden" aria-label="Inicio">
      {/* Fondo: foto real del portafolio + textura dorada */}
      <div className="absolute inset-0 -z-10">
        <Image
          src="/images/gallery/portafolio_p5_1.jpg"
          alt="Evento ENIGMA con arañas de cristal y flores"
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
        {/* Velo oscuro elegante */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0b0a08]/85 via-[#0b0a08]/60 to-[#0b0a08]" />
        {/* Partículas doradas del portafolio */}
        <div
          className="absolute inset-0 opacity-25 mix-blend-screen bg-cover bg-center"
          style={{ backgroundImage: "url('/images/hero/gold-particles.jpg')" }}
        />
      </div>

      <div className="container mx-auto px-4 pt-28 pb-20">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-[#0b0a08]/60 backdrop-blur px-4 py-1.5 text-xs tracking-[0.18em] uppercase text-gold"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden />
            {t.hero.badge}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="mt-6 font-display text-4xl sm:text-6xl lg:text-7xl font-semibold leading-[1.08]"
          >
            {t.hero.title1}{" "}
            <span className="text-gradient-gold animate-gold-shimmer italic">{t.hero.title2}</span>
            {t.hero.title3 ? <> {t.hero.title3}</> : null}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="mt-6 text-base sm:text-lg text-foreground/80 max-w-2xl mx-auto leading-relaxed"
          >
            {t.hero.subtitle}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45 }}
            className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Button
              size="lg"
              onClick={() => go("#cotiza")}
              className="bg-gold hover:bg-gold-light text-[#0b0a08] font-semibold rounded-full h-12 px-8 text-base shadow-[0_0_30px_rgba(201,162,39,0.35)]"
            >
              {t.hero.ctaPrimary}
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => go("#galeria")}
              className="border-gold/50 text-gold hover:bg-gold/10 hover:text-gold-light rounded-full h-12 px-8 text-base"
            >
              {t.hero.ctaSecondary}
            </Button>
          </motion.div>

          {/* Métricas */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.7 }}
            className="mt-16 grid grid-cols-3 max-w-lg mx-auto divide-x divide-gold/20"
          >
            {[
              { v: "+500", l: t.hero.stat1 },
              { v: "7", l: t.hero.stat2 },
              { v: t.hero.stat3, l: t.hero.stat3Sub, small: true },
            ].map((s, i) => (
              <div key={i} className="px-3">
                <p className={`font-display text-gold ${s.small ? "text-xl sm:text-2xl" : "text-3xl sm:text-4xl"} font-semibold`}>
                  {s.v}
                </p>
                <p className="mt-1 text-[11px] sm:text-xs uppercase tracking-wider text-foreground/60">{s.l}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Indicador scroll */}
      <button
        onClick={() => go("#servicios")}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 text-gold/70 hover:text-gold transition-colors"
        aria-label="Bajar a servicios"
      >
        <ChevronDown className="w-7 h-7 animate-bounce" />
      </button>
    </section>
  );
}
