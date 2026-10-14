"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ArrowRight, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/components/lang-provider";
import { waLink } from "@/lib/site-config";
import { StatCounter } from "@/components/site/stat-counter";
import { EASE } from "@/components/site/reveal";

/** Hero del home: foto limpia con parallax sutil, sin efectos cargados. */
export function HomeHero() {
  const { t, lang } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  return (
    <section ref={ref} className="relative flex min-h-[100svh] flex-col overflow-hidden">
      {/* Fondo con parallax sutil */}
      <motion.div style={{ y }} className="absolute inset-0 -z-10">
        <Image
          src="/images/hero/hero-main.jpg"
          alt=""
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0b0a08]/78 via-[#0b0a08]/45 to-[#0b0a08]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(11,10,8,0.55)_100%)]" />
      </motion.div>

      {/* Contenido */}
      <motion.div
        style={{ opacity: contentOpacity }}
        className="container mx-auto flex flex-1 flex-col items-center justify-center px-4 pt-28 pb-16 text-center"
      >
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
          className="mb-6 inline-flex items-center gap-3 rounded-full border border-gold/30 bg-[#0b0a08]/40 px-5 py-2 text-[11px] font-medium uppercase tracking-[0.3em] text-gold backdrop-blur-sm"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden />
          {t.hero.badge}
        </motion.p>

        <h1 className="max-w-4xl font-display text-[2.7rem] leading-[1.05] font-semibold text-scene-fg sm:text-6xl lg:text-7xl">
          {["1", "2"].map((line, li) => (
            <motion.span
              key={line}
              className="block"
              initial={{ opacity: 0, y: 36, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.9, delay: 0.22 + li * 0.14, ease: EASE }}
            >
              {li === 0 ? (
                <>
                  {t.hero.title1} <span className="text-gradient-gold on-scene animate-gold-shimmer">{t.hero.title2}</span>
                </>
              ) : (
                t.hero.title3 || ""
              )}
            </motion.span>
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5, ease: EASE }}
          className="mt-6 max-w-2xl text-base leading-relaxed text-scene-fg/80 sm:text-lg"
        >
          {t.hero.subtitle}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.64, ease: EASE }}
          className="mt-9 flex flex-col items-center gap-3 sm:flex-row"
        >
          <Button
            asChild
            size="lg"
            className="h-12 rounded-full bg-gold px-8 text-ink font-semibold shadow-[0_6px_30px_rgba(201,162,39,0.35)] hover:bg-gold-light hover:shadow-[0_6px_36px_rgba(201,162,39,0.5)]"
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
            className="h-12 rounded-full border-scene-fg/25 bg-[#0b0a08]/30 px-8 text-scene-fg backdrop-blur-sm hover:border-gold/60 hover:text-gold"
          >
            <Link href="/servicios">{t.hero.ctaSecondary}</Link>
          </Button>
        </motion.div>
      </motion.div>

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

      {/* WhatsApp flotante */}
      <motion.a
        href={waLink(
          lang === "es" ? "¡Hola ENIGMA! Quiero cotizar un evento." : "Hi ENIGMA! I'd like a quote for an event."
        )}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp"
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.4, type: "spring", stiffness: 260, damping: 16 }}
        className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-gold text-ink shadow-[0_4px_24px_rgba(201,162,39,0.45)] transition-all hover:scale-105 hover:bg-gold-light"
      >
        <MessageCircle className="h-7 w-7" aria-hidden />
      </motion.a>
    </section>
  );
}
