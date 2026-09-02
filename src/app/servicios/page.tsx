"use client";

import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { PageHero } from "@/components/site/page-hero";
import { SectionHeading } from "@/components/site/section-heading";
import { ServiceCard } from "@/components/site/service-card";
import { ProcessSteps } from "@/components/site/process-steps";
import { CtaBanner } from "@/components/site/cta-banner";
import { Stagger, StaggerItem } from "@/components/site/reveal";
import { useLang } from "@/components/lang-provider";
import { SERVICES } from "@/lib/services-data";

export default function ServiciosPage() {
  const { lang, t } = useLang();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <PageHero
          kicker={t.services.kicker}
          title={t.services.title}
          subtitle={t.services.subtitle}
          image="/images/equipment/par-led.jpg"
        />

        <section className="container mx-auto px-4 py-16 sm:py-20">
          <Stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
        </section>

        <div className="border-y border-gold/10 bg-[#0d0c09]">
          <ProcessSteps
            kicker={t.services.processKicker}
            title={t.services.processTitle}
            steps={t.services.steps}
          />
        </div>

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
