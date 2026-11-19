"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { MessageCircle, Sparkles } from "lucide-react";
import { Reveal } from "@/components/site/reveal";
import { useLang } from "@/components/lang-provider";
import { waLink } from "@/lib/site-config";
import { Button } from "@/components/ui/button";

/** Banner CTA de cierre con marco dorado y textura de partículas. */
export function CtaBanner({
  title,
  text,
  primaryLabel,
  primaryHref = "/cotizador",
}: {
  title: string;
  text: string;
  primaryLabel: string;
  primaryHref?: string;
}) {
  const { lang } = useLang();
  return (
    <section className="container mx-auto px-4 py-20 sm:py-24">
      <Reveal>
        <div className="gold-ring-card relative overflow-hidden rounded-3xl bg-scene px-6 py-14 text-center sm:px-12 sm:py-16">
          <div
            className="pointer-events-none absolute inset-0 opacity-25"
            style={{
              backgroundImage: "url(/images/hero/gold-particles.jpg)",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
            aria-hidden
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0b0a08]/70 via-[#0b0a08]/40 to-[#0b0a08]/85" aria-hidden />
          <div className="relative">
            <motion.div
              initial={{ scale: 0, rotate: -30 }}
              whileInView={{ scale: 1, rotate: 0 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 200, damping: 14 }}
              className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full border border-gold/40 bg-gold/10"
            >
              <Sparkles className="h-6 w-6 text-gold" aria-hidden />
            </motion.div>
            <h2 className="mx-auto max-w-2xl font-display text-3xl font-semibold leading-tight text-scene-fg sm:text-4xl">
              {title}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-scene-fg/75">{text}</p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button
                asChild
                size="lg"
                className="h-12 rounded-full bg-gold px-8 text-ink font-semibold shadow-[0_4px_24px_rgba(201,162,39,0.35)] transition-all duration-150 hover:bg-gold-light active:scale-[0.98]"
              >
                <Link href={primaryHref}>{primaryLabel}</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 rounded-full border-gold/40 px-8 text-gold transition-all duration-150 hover:bg-gold/10 active:scale-[0.98]"
              >
                <a
                  href={waLink(
                    lang === "es"
                      ? "¡Hola ENIGMA! Quiero cotizar un evento."
                      : "Hi ENIGMA! I'd like a quote for an event."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="mr-1.5 h-4 w-4" aria-hidden />
                  {lang === "es" ? "WhatsApp directo" : "Direct WhatsApp"}
                </a>
              </Button>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
