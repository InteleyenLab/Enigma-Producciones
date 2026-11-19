"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Check, Cpu, ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { PageHero } from "@/components/site/page-hero";
import { SectionHeading } from "@/components/site/section-heading";
import { ServiceCard } from "@/components/site/service-card";
import { Faq } from "@/components/site/faq";
import { CtaBanner } from "@/components/site/cta-banner";
import { Reveal, Stagger, StaggerItem, EASE } from "@/components/site/reveal";
import { useLang } from "@/components/lang-provider";
import { SERVICES, getService, pick } from "@/lib/services-data";
import { Button } from "@/components/ui/button";

/** Página de detalle de servicio: descripción, características, equipos y FAQs. */
export function ServiceDetail({ slug }: { slug: string }) {
  const { lang, t } = useLang();
  const service = getService(slug);
  if (!service) return null;
  const related = SERVICES.filter((s) => s.slug !== slug).slice(0, 3);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <PageHero
          kicker={t.services.kicker}
          title={pick(service.name, lang)}
          subtitle={pick(service.tagline, lang)}
          image={service.image}
          backHref="/servicios"
          backLabel={t.serviceDetail.back}
        />

        {/* Descripción + características */}
        <section className="container mx-auto px-4 py-16 sm:py-20">
          <div className="grid gap-12 lg:grid-cols-[1.25fr_1fr]">
            <div>
              <Reveal>
                <p className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.32em] text-gold">
                  <span className="inline-block h-px w-8 bg-gold/60" aria-hidden />
                  {t.serviceDetail.overviewLabel}
                </p>
              </Reveal>
              <div className="mt-5 space-y-5">
                {service.long.map((p, i) => (
                  <Reveal key={i} delay={0.06 * i}>
                    <p className="leading-relaxed text-foreground/75">{pick(p, lang)}</p>
                  </Reveal>
                ))}
              </div>
            </div>
            <Reveal delay={0.1}>
              <div className="gold-ring-card rounded-2xl bg-card p-7 lg:sticky lg:top-24">
                <h3 className="font-display text-xl font-semibold">{t.serviceDetail.featuresTitle}</h3>
                <ul className="mt-5 space-y-3.5">
                  {service.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm leading-relaxed text-foreground/70">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold/15">
                        <Check className="h-3 w-3 text-gold" aria-hidden />
                      </span>
                      {pick(f, lang)}
                    </li>
                  ))}
                </ul>
                <Button
                  asChild
                  className="mt-7 w-full rounded-full bg-gold font-semibold text-ink hover:bg-gold-light"
                >
                  <Link href={`/cotizador?servicio=${service.slug}`}>{t.serviceDetail.ctaButton}</Link>
                </Button>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Equipos con especificaciones */}
        <section className="border-y border-gold/10 bg-surface py-16 sm:py-20">
          <div className="container mx-auto px-4">
            <SectionHeading
              kicker={t.serviceDetail.equipmentKicker}
              title={t.serviceDetail.equipmentTitle}
            />
            <Stagger className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {service.equipment.map((eq) => (
                <StaggerItem key={eq.img} className="h-full">
                  <motion.article
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.99 }}
                    transition={{ duration: 0.25, ease: EASE }}
                    className="gold-ring-card flex h-full flex-col overflow-hidden rounded-2xl bg-card"
                  >
                    <div className="relative h-52 overflow-hidden">
                      <Image
                        src={eq.img}
                        alt={pick(eq.name, lang)}
                        fill
                        sizes="(max-width:768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-700 ease-out hover:scale-[1.03]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <h3 className="font-display text-lg font-semibold leading-snug">{pick(eq.name, lang)}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-foreground/75">{pick(eq.desc, lang)}</p>
                      <div className="mt-4 rounded-xl border border-gold/15 bg-background/60 p-4">
                        <p className="mb-2.5 flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.24em] text-gold">
                          <Cpu className="h-3.5 w-3.5" aria-hidden />
                          {t.serviceDetail.specsLabel}
                        </p>
                        <ul className="space-y-1.5">
                          {eq.specs[lang].map((sp, i) => (
                            <li key={i} className="flex items-start gap-2 text-xs leading-relaxed text-foreground/70">
                              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-gold" aria-hidden />
                              {sp}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </motion.article>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>

        {/* FAQs del servicio */}
        <section className="container mx-auto px-4 py-16 sm:py-20">
          <SectionHeading
            kicker={t.home.faqKicker}
            title={t.serviceDetail.faqTitle}
          />
          <div className="mt-10">
            <Faq
              items={service.faqs.map((f) => ({ q: pick(f.q, lang), a: pick(f.a, lang) }))}
            />
          </div>
        </section>

        {/* Servicios relacionados */}
        <section className="border-t border-gold/10 bg-surface py-16 sm:py-20">
          <div className="container mx-auto px-4">
            <SectionHeading
              kicker={t.serviceDetail.relatedKicker}
              title={t.serviceDetail.relatedTitle}
            />
            <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((s) => (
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
                className="inline-flex items-center gap-2 text-sm font-medium text-gold transition-colors hover:text-gold-light"
              >
                {t.serviceDetail.back}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </Reveal>
          </div>
        </section>

        <CtaBanner
          title={t.serviceDetail.ctaTitle}
          text={t.serviceDetail.ctaText}
          primaryLabel={t.serviceDetail.ctaButton}
          primaryHref={`/cotizador?servicio=${service.slug}`}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
