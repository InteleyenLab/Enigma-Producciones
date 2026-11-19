"use client";

import Image from "next/image";
import { Lightbulb, Medal, Rocket, Target, Eye, HelpCircle } from "lucide-react";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { PageHero } from "@/components/site/page-hero";
import { SectionHeading } from "@/components/site/section-heading";
import { ProcessSteps } from "@/components/site/process-steps";
import { CtaBanner } from "@/components/site/cta-banner";
import { StatCounter } from "@/components/site/stat-counter";
import { Reveal, Stagger, StaggerItem } from "@/components/site/reveal";
import { useLang } from "@/components/lang-provider";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const VALUE_ICONS = [Medal, Rocket, Target, Lightbulb];

export function NosotrosContent() {
  const { t, lang } = useLang();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <PageHero
          kicker={t.about.kicker}
          title={t.about.title}
          subtitle={t.about.lead}
          image="/images/gallery/sofitel_baru_boda.webp"
          backHref="/"
          backLabel={t.nav.home}
        />

        {/* Historia */}
        <section className="container mx-auto px-4 py-16 sm:py-20">
          <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:items-start">
            <div>
              <SectionHeading align="left" kicker={t.about.kicker} title={t.about.storyTitle} />
              <div className="mt-2 space-y-5">
                {t.about.story.map((p, i) => (
                  <Reveal key={i} delay={0.06 * i}>
                    <p className="leading-relaxed text-foreground/85">{p}</p>
                  </Reveal>
                ))}
              </div>
            </div>
            <Reveal delay={0.15} className="space-y-4 lg:sticky lg:top-24">
              <div className="gold-ring-card relative aspect-[4/3] overflow-hidden rounded-2xl">
                <Image
                  src="/images/gallery/sofitel_baru_boda.webp"
                  alt="ENIGMA Producciones — Producción técnica en Cartagena"
                  fill
                  unoptimized
                  sizes="(max-width:1024px) 100vw, 40vw"
                  className="object-cover transition-transform duration-700 hover:scale-[1.02]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a08]/50 to-transparent" />
              </div>
              <div className="gold-ring-card rounded-2xl bg-card p-6">
                <p className="flex items-center gap-2.5 font-display text-lg font-semibold">
                  <Eye className="h-5 w-5 text-gold" aria-hidden />
                  {t.about.mission.title}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-foreground/80">{t.about.mission.text}</p>
                <div className="my-4 h-px bg-gold/15" />
                <p className="flex items-center gap-2.5 font-display text-lg font-semibold">
                  <Target className="h-5 w-5 text-gold" aria-hidden />
                  {t.about.vision.title}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-foreground/80">{t.about.vision.text}</p>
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
                    <div className="gold-ring-card group h-full rounded-2xl bg-card p-7 text-center transition-all duration-300 hover:-translate-y-1 active:scale-[0.99]">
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

        {/* Sección de preguntas frecuentes mejorada: Por qué elegir a ENIGMA */}
        <section className="container mx-auto px-4 py-16 sm:py-20">
          <SectionHeading
            title={lang === "es" ? "Preguntas clave sobre nuestro respaldo técnico" : "Key questions about our technical capabilities"}
            kicker={lang === "es" ? "¿Por qué elegir a ENIGMA?" : "Why choose ENIGMA?"}
            subtitle={lang === "es" ? "Todo lo que necesitas saber sobre nuestra solvencia técnica, certificaciones y logística en Cartagena." : "Everything you need to know about our technical standards, certifications and event logistics in Cartagena."}
          />

          <div className="mx-auto mt-12 max-w-4xl">
            <Accordion type="single" collapsible defaultValue="faq-0" className="space-y-4">
              {[
                {
                  qEs: "¿Qué solvencia técnica y certificaciones tienen los equipos de ENIGMA?",
                  qEn: "What technical qualifications and certifications do ENIGMA equipment have?",
                  aEs: "Contamos con marcas de referencia mundial en la industria del espectáculo: microfonía digital Shure SLX-D, sistemas Line Array con procesadores DSP, iluminación inteligente con protocolos DMX y consolas digitales. Nuestras estructuras Truss de aluminio son modulares y certificadas para montajes aéreos seguros, operadas por personal técnico calificado con altos estándares de seguridad operativa.",
                  aEn: "We deploy world-standard brands including Shure SLX-D digital mics, line arrays with DSP processors, intelligent DMX lighting, and digital mixing consoles. Our modular aluminum trussing is certified for secure overhead rigging, handled by trained technicians adhering to strict safety protocols.",
                },
                {
                  qEs: "¿Cómo garantizan que no habrá fallas de sonido o energía en mi evento?",
                  qEn: "How do you ensure zero sound or power failures during my event?",
                  aEs: "Operamos bajo filosofía de redundancia y prevención: consolas y procesadores están conectados a sistemas ininterrumpidos de potencia (UPS online). Además, dividimos la carga eléctrica en circuitos independientes para audio, iluminación y video. Para locaciones complejas o exteriores, disponemos de plantas eléctricas insonorizadas de respaldo con transferencia automática.",
                  aEn: "We operate with redundancy: all primary consoles and video DSPs run on online UPS backup systems. Power loads are separated across independent circuits for audio, lights and video, with optional silent generator backups.",
                },
                {
                  qEs: "¿Con cuánta anticipación realizan el montaje y las pruebas de sonido?",
                  qEn: "How many hours prior do you install and soundcheck?",
                  aEs: "Llegamos entre 4 y 8 horas antes del evento (o el día anterior en bodas y congresos de gran envergadura). Todo el montaje queda alineado, probado y calibrado con suficiente antelación, garantizando que el salón esté silencioso e impecable antes de la llegada del primer invitado.",
                  aEn: "We load in 4 to 8 hours ahead (or the day prior for major weddings and congresses). Rigging, alignment, and soundcheck are completely wrapped well before the first guest arrives.",
                },
                {
                  qEs: "¿Cómo se coordinan con mi Wedding Planner o la administración de la locación?",
                  qEn: "How do you coordinate with my Wedding Planner and the venue?",
                  aEs: "Realizamos un scouting técnico preliminar para evaluar acometidas eléctricas, accesos de carga, alturas de cuelgue y normativas acústicas de la locación (especialmente en baluartes y centros patrimoniales de Cartagena). Mantenemos comunicación directa con tu planner y decorador para que los cables queden invisibles y el diseño técnico complemente la estética de tu celebración.",
                  aEn: "We conduct preliminary site inspections to verify power drops, load-in access, ceiling heights, and noise limits (especially in Cartagena's colonial ramparts). We integrate seamlessly with planners and designers to conceal wiring and respect venue aesthetics.",
                },
                {
                  qEs: "¿Tienen cobertura y disponibilidad fuera de Cartagena de Indias?",
                  qEn: "Do you produce destination events outside Cartagena?",
                  aEs: "Sí. Aunque nuestro hub de operaciones principal está en Cartagena de Indias, producimos eventos en Barranquilla, Santa Marta, Islas del Rosario, Barú y cualquier destino del Caribe y Colombia, contando con logística y vehículos propios de transporte especializado.",
                  aEn: "Yes. While our headquarters are in Cartagena, we regularly produce events in Barranquilla, Santa Marta, Rosario Islands, Baru and throughout Colombia with dedicated technical transport logistics.",
                },
                {
                  qEs: "¿Cómo es el proceso de reserva y formalización de la cotización?",
                  qEn: "How does the quote confirmation and booking process work?",
                  aEs: "Una vez aprobada tu propuesta a través de nuestro cotizador, expedimos la cotización oficial con ficha técnica detallada y contrato de prestación de servicios. La fecha queda bloqueada en firme con el anticipo acordado y el saldo se liquida según cronograma pactado previo al evento.",
                  aEn: "Once your proposal is approved via our quoter, we issue the official production contract with equipment riders. The date is locked upon deposit, with clear milestone terms prior to event execution.",
                },
              ].map((faq, i) => (
                <AccordionItem
                  key={i}
                  value={`faq-${i}`}
                  className="rounded-2xl border border-gold/25 bg-card px-5 sm:px-6 transition-all data-[state=open]:border-gold data-[state=open]:shadow-lg"
                >
                  <AccordionTrigger className="text-left font-display text-base sm:text-lg font-semibold text-foreground hover:text-gold hover:no-underline py-5">
                    <span className="flex items-center gap-3">
                      <HelpCircle className="h-5 w-5 text-gold shrink-0" />
                      <span>{lang === "es" ? faq.qEs : faq.qEn}</span>
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-foreground/75 pb-5 pl-8">
                    {lang === "es" ? faq.aEs : faq.aEn}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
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
