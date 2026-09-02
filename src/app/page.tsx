"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Check } from "lucide-react";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { HomeHero } from "@/components/site/home/hero";
import { GalleryStrip } from "@/components/site/home/gallery-strip";
import { Marquee } from "@/components/site/marquee";
import { SectionHeading } from "@/components/site/section-heading";
import { ServiceCard } from "@/components/site/service-card";
import { Faq } from "@/components/site/faq";
import { CtaBanner } from "@/components/site/cta-banner";
import { Reveal, Stagger, StaggerItem } from "@/components/site/reveal";
import { useLang } from "@/components/lang-provider";
import { SERVICES, pick } from "@/lib/services-data";

export default function Home() {
  const { lang, t } = useLang();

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
                  className="mt-7 inline-flex items-center gap-2 text-sm font-medium text-gold transition-colors hover:text-gold-light"
                >
                  {t.home.introCta}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </Reveal>
            </div>
            <Reveal delay={0.15} className="relative">
              <div className="gold-ring-card relative aspect-[4/3] overflow-hidden rounded-2xl">
                <Image
                  src="/images/gallery/portafolio_p5_1.jpg"
                  alt="ENIGMA Producciones en acción"
                  fill
                  sizes="(max-width:1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a08]/45 to-transparent" />
              </div>
              <div className="gold-ring-card absolute -bottom-6 -left-4 hidden rounded-xl bg-card px-6 py-4 sm:block">
                <p className="font-display text-2xl font-semibold text-gradient-gold">300+</p>
                <p className="text-xs uppercase tracking-[0.2em] text-foreground/60">{t.hero.stat1}</p>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Servicios resumen */}
        <section className="border-y border-gold/10 bg-[#0d0c09] py-20 sm:py-24">
          <div className="container mx-auto px-4">
            <SectionHeading
              kicker={t.home.servicesKicker}
              title={t.home.servicesTitle}
              subtitle={t.home.servicesSubtitle}
            />
            <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {SERVICES.map((s) => (
                <StaggerItem key={s.slug} className="h-full">
                  <ServiceCard
                    service={s}
                    lang={lang}
                    labels={{ detail: t.services.detailCta, included: t.services.included }}
                  />
                </StaggerItem>
              ))}
            </Stagger>
            <Reveal className="mt-10 text-center">
              <Link
                href="/servicios"
                className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-7 py-3 text-sm font-medium text-gold transition-all hover:bg-gold hover:text-[#0b0a08]"
              >
                {t.home.servicesCta}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </Reveal>
          </div>
        </section>

        {/* Teaser Nosotros */}
        <section className="container mx-auto px-4 py-20 sm:py-24">
          <div className="gold-ring-card relative overflow-hidden rounded-3xl bg-card">
            <div className="grid gap-8 p-8 sm:p-12 lg:grid-cols-[1.4fr_1fr] lg:items-center">
              <div>
                <p className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.32em] text-gold">
                  <span className="inline-block h-px w-8 bg-gold/60" aria-hidden />
                  {t.home.aboutKicker}
                </p>
                <h2 className="mt-4 font-display text-3xl font-semibold leading-tight sm:text-4xl">
                  {t.home.aboutTitle}
                </h2>
                <p className="mt-4 max-w-xl leading-relaxed text-foreground/70">{t.home.aboutText}</p>
                <div className="mt-7 flex flex-wrap gap-x-8 gap-y-3">
                  {SERVICES.slice(0, 4).map((s) => (
                    <span key={s.slug} className="flex items-center gap-2 text-sm text-foreground/65">
                      <Check className="h-4 w-4 text-gold" aria-hidden />
                      {pick(s.name, lang)}
                    </span>
                  ))}
                </div>
                <Link
                  href="/nosotros"
                  className="mt-8 inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3 text-sm font-semibold text-[#0b0a08] transition-colors hover:bg-gold-light"
                >
                  {t.home.aboutCta}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
              <div className="relative hidden aspect-square overflow-hidden rounded-2xl lg:block">
                <Image
                  src="/images/gallery/portafolio_p2_0.jpg"
                  alt=""
                  fill
                  sizes="33vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Galería resumen */}
        <GalleryStrip />

        {/* FAQ general */}
        <section className="border-y border-gold/10 bg-[#0d0c09] py-20 sm:py-24">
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
        <CtaBanner title={t.home.finalTitle} text={t.home.finalText} primaryLabel={t.home.finalPrimary} />
      </main>
      <SiteFooter />
    </div>
  );
}
