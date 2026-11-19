"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { HomeHero } from "@/components/site/home/hero";
import { GalleryStrip } from "@/components/site/home/gallery-strip";
import { Marquee } from "@/components/site/marquee";
import { SectionHeading } from "@/components/site/section-heading";
import { Faq } from "@/components/site/faq";
import { CtaBanner } from "@/components/site/cta-banner";
import { Reveal } from "@/components/site/reveal";
import { useLang } from "@/components/lang-provider";
import { StatCounter } from "@/components/site/stat-counter";

export function HomeContent() {
  const { t } = useLang();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <HomeHero />
        <Marquee items={t.marquee} />

        {/* Resumen introductorio */}
        <section className="container mx-auto px-4 py-20 sm:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <SectionHeading
                align="left"
                kicker={t.home.introKicker}
                title={t.home.introTitle.split(" ").slice(0, 3).join(" ")}
                gold={t.home.introTitle.split(" ").slice(3).join(" ")}
              />
              <Reveal delay={0.2}>
                <p className="mt-6 leading-relaxed text-foreground/70">{t.home.introText1}</p>
                <p className="mt-4 leading-relaxed text-foreground/70">{t.home.introText2}</p>
                <Link
                  href="/nosotros"
                  className="mt-7 inline-flex items-center gap-2 text-sm font-medium text-gold transition-all hover:text-gold-light active:scale-[0.98]"
                >
                  {t.home.introCta}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </Reveal>
            </div>
            <Reveal delay={0.15} className="relative">
              <div className="gold-ring-card relative aspect-[4/3] overflow-hidden rounded-2xl">
                <Image
                  src="/images/gallery/sofitel_baru_boda.webp"
                  alt="ENIGMA Producciones en acción — Sofitel Barú Calablanca"
                  fill
                  unoptimized
                  sizes="(max-width:1024px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 hover:scale-[1.02]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a08]/45 to-transparent" />
              </div>
              <div className="gold-ring-card absolute -bottom-6 -left-4 hidden rounded-xl bg-card px-6 py-4 sm:block">
                <StatCounter value={300} suffix="+" label={t.hero.stat1} badgeMode />
              </div>
            </Reveal>
          </div>
        </section>

        {/* Galería resumen */}
        <GalleryStrip />

        {/* FAQ general */}
        <section className="border-y border-gold/10 bg-surface py-20 sm:py-24">
          <div className="container mx-auto px-4">
            <SectionHeading
              kicker={t.home.faqKicker}
              title={t.home.faqTitle}
              subtitle={t.home.faqSubtitle}
            />
            <div className="mt-12">
              <Faq items={t.faq.items} />
            </div>
          </div>
        </section>

        {/* CTA final */}
        <CtaBanner
          title={t.home.finalTitle}
          text={t.home.finalText}
          primaryLabel={t.home.finalPrimary}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
