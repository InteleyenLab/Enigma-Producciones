"use client";

import Image from "next/image";
import { Lightbulb, Medal, Rocket, Target, Eye } from "lucide-react";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { PageHero } from "@/components/site/page-hero";
import { SectionHeading } from "@/components/site/section-heading";
import { ProcessSteps } from "@/components/site/process-steps";
import { CtaBanner } from "@/components/site/cta-banner";
import { StatCounter } from "@/components/site/stat-counter";
import { Reveal, Stagger, StaggerItem } from "@/components/site/reveal";
import { useLang } from "@/components/lang-provider";

const VALUE_ICONS = [Medal, Rocket, Target, Lightbulb];

export default function NosotrosPage() {
  const { t } = useLang();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <PageHero
          kicker={t.about.kicker}
          title={t.about.title}
          subtitle={t.about.lead}
          image="/images/gallery/portafolio_p4_1.jpg"
          backHref="/"
          backLabel={t.nav.home}
        />

        {/* Historia */}
        <section className="container mx-auto px-4 py-16 sm:py-20">
          <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:items-start">
            <div>
              <SectionHeading align="left" kicker={t.about.storyTitle} title={t.about.storyTitle} />
              <div className="mt-2 space-y-5">
                {t.about.story.map((p, i) => (
                  <Reveal key={i} delay={0.06 * i}>
                    <p className="leading-relaxed text-foreground/75">{p}</p>
                  </Reveal>
                ))}
              </div>
            </div>
            <Reveal delay={0.15} className="space-y-4 lg:sticky lg:top-24">
              <div className="gold-ring-card relative aspect-[4/3] overflow-hidden rounded-2xl">
                <Image
                  src="/images/gallery/portafolio_p7_2.jpg"
                  alt="ENIGMA Producciones"
                  fill
                  sizes="(max-width:1024px) 100vw, 40vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a08]/50 to-transparent" />
              </div>
              <div className="gold-ring-card rounded-2xl bg-card p-6">
                <p className="flex items-center gap-2.5 font-display text-lg font-semibold">
                  <Eye className="h-5 w-5 text-gold" aria-hidden />
                  {t.about.mission.title}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-foreground/65">{t.about.mission.text}</p>
                <div className="my-4 h-px bg-gold/15" />
                <p className="flex items-center gap-2.5 font-display text-lg font-semibold">
                  <Target className="h-5 w-5 text-gold" aria-hidden />
                  {t.about.vision.title}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-foreground/65">{t.about.vision.text}</p>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Valores */}
        <section className="border-y border-gold/10 bg-surface py-16 sm:py-20">
          <div className="container mx-auto px-4">
            <SectionHeading title={t.about.valuesTitle} kicker={t.about.kicker} />
            <Stagger className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {t.about.values.map((v, i) => {
                const Icon = VALUE_ICONS[i % VALUE_ICONS.length];
                return (
                  <StaggerItem key={v.title} className="h-full">
                    <div className="gold-ring-card group h-full rounded-2xl bg-card p-7 text-center transition-transform hover:-translate-y-1.5">
                      <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-gold/30 bg-gold/10 text-gold transition-colors group-hover:bg-gold group-hover:text-ink">
                        <Icon className="h-5 w-5" aria-hidden />
                      </span>
                      <h3 className="font-display text-lg font-semibold">{v.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-foreground/60">{v.desc}</p>
                    </div>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </div>
        </section>

        {/* Cifras */}
        <section className="container mx-auto px-4 py-16 sm:py-20">
          <SectionHeading kicker={t.about.kicker} title={t.about.statsTitle} />
          <div className="mx-auto mt-12 grid max-w-3xl grid-cols-1 gap-10 sm:grid-cols-3">
            <StatCounter value={300} suffix="+" label={t.hero.stat1} />
            <StatCounter value={6} suffix="" label={t.hero.stat2} />
            <StatCounter value={24} suffix="h" label={t.hero.stat3} />
          </div>
        </section>

        {/* Proceso */}
        <div className="border-y border-gold/10 bg-surface">
          <ProcessSteps
            kicker={t.about.processKicker}
            title={t.about.processTitle}
            steps={t.services.steps}
          />
        </div>

        {/* Por qué elegirnos */}
        <section className="container mx-auto px-4 py-16 sm:py-20">
          <SectionHeading title={t.about.whyTitle} kicker={t.about.kicker} />
          <Stagger className="mt-12 grid gap-5 sm:grid-cols-2">
            {t.about.why.map((w, i) => (
              <StaggerItem key={w.title} className="h-full">
                <div className="gold-ring-card flex h-full items-start gap-5 rounded-2xl bg-card p-7">
                  <span className="font-display text-4xl font-semibold text-gold/25">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-semibold">{w.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-foreground/60">{w.desc}</p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </section>

        <CtaBanner
          title={t.about.ctaTitle}
          text={t.about.ctaText}
          primaryLabel={t.about.ctaButton}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
