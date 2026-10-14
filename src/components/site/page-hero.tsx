"use client";

import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import { useRef } from "react";
import { EASE } from "@/components/site/reveal";

/** Hero de páginas interiores con fondo parallax y entrada animada. */
export function PageHero({
  kicker,
  title,
  titleGold,
  subtitle,
  image,
  backHref,
  backLabel,
}: {
  kicker: string;
  title: string;
  titleGold?: string;
  subtitle?: string;
  image: string;
  backHref?: string;
  backLabel?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.25]);

  return (
    <section ref={ref} className="relative flex min-h-[54svh] items-end overflow-hidden pt-24">
      <motion.div style={{ y, opacity }} className="absolute inset-0 -z-10">
        <Image src={image} alt="" fill priority className="object-cover" sizes="100vw" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0b0a08]/80 via-[#0b0a08]/55 to-[#0b0a08]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b0a08]/70 via-transparent to-[#0b0a08]/40" />
      </motion.div>

      <div className="container mx-auto px-4 pb-14">
        {backHref && (
          <motion.div
            initial={{ opacity: 0, x: -14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            <Link
              href={backHref}
              className="mb-6 inline-flex items-center gap-2 text-sm text-gold/85 transition-colors hover:text-gold"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
              {backLabel}
            </Link>
          </motion.div>
        )}
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="mb-3 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.32em] text-gold"
        >
          <span className="inline-block h-px w-8 bg-gold/60" aria-hidden />
          {kicker}
        </motion.p>
        <h1 className="max-w-3xl font-display text-4xl leading-[1.08] font-semibold text-scene-fg sm:text-5xl lg:text-6xl">
          <motion.span
            className="block"
            initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.8, delay: 0.08, ease: EASE }}
          >
            {title} {titleGold && <span className="text-gradient-gold on-scene animate-gold-shimmer">{titleGold}</span>}
          </motion.span>
        </h1>
        {subtitle && (
          <motion.p
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
            className="mt-5 max-w-2xl text-base text-scene-fg/80 sm:text-lg"
          >
            {subtitle}
          </motion.p>
        )}
      </div>
    </section>
  );
}
