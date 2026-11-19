"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  X,
  MapPin,
  Calendar,
  Sparkles,
  Volume2,
  Tv,
  Flame,
  ArrowRight,
  Layers,
} from "lucide-react";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { PageHero } from "@/components/site/page-hero";
import { CtaBanner } from "@/components/site/cta-banner";
import { useLang } from "@/components/lang-provider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Item {
  id: number | string;
  url: string;
  category: string;
  titleEs: string;
  titleEn: string;
  active?: boolean;
  venueEs?: string | null;
  venueEn?: string | null;
  year?: string | null;
  attendance?: string | null;
  sound?: string | null;
  lighting?: string | null;
  video?: string | null;
  fx?: string | null;
  rigging?: string | null;
}

interface EventMetadata {
  venueEs: string;
  venueEn: string;
  year: string;
  attendance: string;
  sound: string;
  lighting: string;
  video: string;
  fx: string;
  rigging: string;
}

// Fallback por defecto si el ítem no tiene ficha técnica personalizada
function getCategoryFallback(category: string): EventMetadata {
  const cat = (category || "").toLowerCase();
  if (cat.includes("boda")) {
    return {
      venueEs: "Baluarte San Francisco Javier · Centro Histórico, Cartagena",
      venueEn: "San Francisco Javier Bastion · Walled City, Cartagena",
      year: "2025 – 2026",
      attendance: "180 – 350 invitados",
      sound: "Sistemas Line Array activo de 3 vías con subgraves 18\" y microfonía digital Shure SLX-D.",
      lighting: "Cabezas móviles Beam 7R, iluminación arquitectónica cálida en muros coloniales y mesa principal.",
      video: "Pantalla LED P2.9 High Definition calibrada para visuales personalizados de la pareja.",
      fx: "Criojets CO2 en hora loca y chispas frías Sparkular para primer baile nupcial.",
      rigging: "Estructura Truss en aluminio pulido certificada para intemperie frente al mar.",
    };
  }
  if (cat.includes("quince") || cat.includes("xv")) {
    return {
      venueEs: "Salón Imperial · Casa 1537, Cartagena",
      venueEn: "Imperial Ballroom · Casa 1537, Cartagena",
      year: "2025 – 2026",
      attendance: "200 – 400 invitados",
      sound: "Rider DJ profesional con monitoreo cabina, subwoofer doble y sistema envolvente para fiesta.",
      lighting: "Show de iluminación inteligente DMX con cabezas móviles Spot y barras LED pixel mapping.",
      video: "Cabina DJ Booth LED integrada y pantalla central P2.9 para cronología y video de homenaje.",
      fx: "Humo bajo denso tipo nube para el vals, criojets CO2 y cascada de chispas frías.",
      rigging: "Montaje perimetral autoportante en aluminio sin anclajes invasivos a muros.",
    };
  }
  if (cat.includes("grado")) {
    return {
      venueEs: "Centro de Convenciones Cartagena de Indias (CCCI)",
      venueEn: "Cartagena de Indias Convention Center (CCCI)",
      year: "2025 – 2026",
      attendance: "500 – 1.200 asistentes",
      sound: "Distribución sonora uniforme con delays calibrados y microfonía para presídium y oradores.",
      lighting: "Iluminación de escenario frontal blanca balanceada para transmisión y fotografía ceremonial.",
      video: "Pantalla LED gigante central y pantallas laterales de repetición con procesador 4K.",
      fx: "Confeti stream metálico dorado y chispas frías sincronizadas al momento cumbre.",
      rigging: "Parrilla de rigging suspendida a motor certificada bajo norma de seguridad.",
    };
  }
  // Corporativo y general
  return {
    venueEs: "Hotel Sofitel Legend Santa Clara · Cartagena de Indias",
    venueEn: "Sofitel Legend Santa Clara Hotel · Cartagena de Indias",
    year: "2025 – 2026",
    attendance: "250 – 800 delegados",
    sound: "Consolas digitales Midas, microfonía inalámbrica de solapa y mano con cero interferencias.",
    lighting: "Diseño lumínico corporativo con paleta de marca y wash escénico sin deslumbramiento.",
    video: "Display LED Ultra-HD P2.9 con switchers de video profesionales para conferencias y galas.",
    fx: "Iluminación de apertura con gobos personalizados y efectos de impacto controlado.",
    rigging: "Estructuras modulares de aluminio con acabado negro mate de bajo reflejo.",
  };
}

// Catálogo enriquecido: usa los datos específicos del ítem si existen, o el fallback según categoría
function getEventMetadata(item: Item): EventMetadata {
  const fallback = getCategoryFallback(item.category);
  return {
    venueEs: item.venueEs || fallback.venueEs,
    venueEn: item.venueEn || fallback.venueEn,
    year: item.year || fallback.year,
    attendance: item.attendance || fallback.attendance,
    sound: item.sound || fallback.sound,
    lighting: item.lighting || fallback.lighting,
    video: item.video || fallback.video,
    fx: item.fx || fallback.fx,
    rigging: item.rigging || fallback.rigging,
  };
}

export function GaleriaContent() {
  const { lang, t } = useLang();
  const [items, setItems] = useState<Item[]>([]);
  const [filter, setFilter] = useState("todos");
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/gallery", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (alive && d?.items) setItems((d.items as Item[]).filter((x) => x.active !== false));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const filters = useMemo(() => {
    const counts = items.reduce<Record<string, number>>((acc, it) => {
      const cat = (it.category || "").toLowerCase();
      acc[cat] = (acc[cat] || 0) + 1;
      return acc;
    }, {});

    const baseFilters = [
      { key: "todos", label: `${t.gallery.all} (${items.length})` },
      { key: "bodas", label: `${t.gallery.bodas} (${counts["bodas"] || 0})` },
      { key: "quinceaneras", label: `${t.gallery.quinceaneras} (${counts["quinceaneras"] || 0})` },
      { key: "grados", label: `${t.gallery.grados} (${counts["grados"] || 0})` },
      { key: "corporativos", label: `${t.gallery.corporativos} (${counts["corporativos"] || 0})` },
    ];

    // Mostrar solo filtros que tengan al menos 1 foto, manteniendo 'todos' siempre visible
    return baseFilters.filter((f) => f.key === "todos" || (counts[f.key] && counts[f.key] > 0));
  }, [items, t]);

  const shown = filter === "todos" ? items : items.filter((i) => i.category === filter);

  const next = useCallback(
    () => setSelectedIdx((i) => (i === null ? null : (i + 1) % shown.length)),
    [shown.length]
  );
  const prev = useCallback(
    () => setSelectedIdx((i) => (i === null ? null : (i - 1 + shown.length) % shown.length)),
    [shown.length]
  );

  useEffect(() => {
    if (selectedIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedIdx(null);
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [selectedIdx, next, prev]);

  const currentItem = selectedIdx !== null ? shown[selectedIdx] : null;
  const currentMeta = currentItem ? getEventMetadata(currentItem) : null;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <PageHero
          kicker={t.gallery.kicker}
          title={t.gallery.title}
          subtitle={t.gallery.subtitle}
          image="/images/gallery/sofitel_baru_boda.webp"
          backHref="/"
          backLabel={t.nav.home}
        />

        <section className="container mx-auto px-4 py-12 sm:py-16">
          {/* Filtros de Portafolio */}
          <div className="mb-10 flex flex-wrap items-center justify-center gap-2">
            {filters.map((f) => (
              <button
                key={f.key}
                onClick={() => {
                  setFilter(f.key);
                  setSelectedIdx(null);
                }}
                className={cn(
                  "rounded-full border px-5 py-2 text-xs uppercase tracking-wider transition-all cursor-pointer",
                  filter === f.key
                    ? "border-gold bg-gold font-bold text-ink shadow-md"
                    : "border-gold/30 text-foreground/75 hover:border-gold hover:text-gold"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Grilla de Portafolio Fotográfico de Alta Calidad (Limpio y Visual) */}
          {shown.length === 0 ? (
            <p className="py-20 text-center text-foreground/50">{t.gallery.empty}</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {shown.map((it, idx) => (
                <div
                  key={it.id}
                  onClick={() => setSelectedIdx(idx)}
                  className="group relative cursor-pointer overflow-hidden rounded-2xl border border-gold/20 bg-card transition-all duration-300 hover:border-gold hover:shadow-xl hover:-translate-y-1 active:scale-[0.99]"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-background">
                    <Image
                      src={it.url}
                      alt={lang === "es" ? it.titleEs : it.titleEn}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a08]/85 via-[#0b0a08]/20 to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-90" />
                  </div>

                  {/* Detalle minimalista en la tarjeta */}
                  <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-3">
                    <div>
                      <span className="inline-block rounded-full border border-gold/40 bg-gold/20 px-2.5 py-0.5 text-[10px] uppercase tracking-wider font-semibold text-gold backdrop-blur-sm">
                        {it.category}
                      </span>
                      <h3 className="mt-1.5 font-display text-base font-bold text-scene-fg drop-shadow-sm group-hover:text-gold transition-colors">
                        {lang === "es" ? it.titleEs : it.titleEn}
                      </h3>
                    </div>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold transition-all duration-300 group-hover:bg-gold group-hover:text-ink">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <CtaBanner
          title={t.gallery.ctaTitle}
          text={t.gallery.ctaText}
          primaryLabel={t.gallery.ctaButton}
        />
      </main>
      <SiteFooter />

      {/* Modal / Lightbox Interactivo de Portafolio con Ficha Técnica Completa */}
      <AnimatePresence>
        {currentItem && currentMeta && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#050403]/95 p-3 sm:p-6 backdrop-blur-md overflow-y-auto"
            onClick={() => setSelectedIdx(null)}
            role="dialog"
            aria-modal="true"
          >
            {/* Botón cerrar */}
            <button
              className="absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 bg-[#0e0c08]/80 text-gold transition hover:bg-gold hover:text-ink cursor-pointer"
              onClick={() => setSelectedIdx(null)}
              aria-label="Cerrar ventana"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>

            {/* Flechas de navegación */}
            {shown.length > 1 && (
              <>
                <button
                  className="absolute left-2 sm:left-5 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-gold/40 bg-[#0e0c08]/80 text-gold transition hover:bg-gold hover:text-ink cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    prev();
                  }}
                  aria-label="Anterior"
                >
                  <ChevronLeft className="h-6 w-6" aria-hidden />
                </button>
                <button
                  className="absolute right-2 sm:right-5 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-gold/40 bg-[#0e0c08]/80 text-gold transition hover:bg-gold hover:text-ink cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    next();
                  }}
                  aria-label="Siguiente"
                >
                  <ChevronRight className="h-6 w-6" aria-hidden />
                </button>
              </>
            )}

            {/* Contenedor del showcase */}
            <motion.div
              key={currentItem.id}
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="relative my-auto w-full max-w-5xl overflow-hidden rounded-3xl border border-gold/30 bg-[#12100c] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_1fr]">
                {/* Fotografía principal en gran formato */}
                <div className="relative min-h-[320px] sm:min-h-[460px] lg:min-h-full bg-black">
                  <Image
                    src={currentItem.url}
                    alt={lang === "es" ? currentItem.titleEs : currentItem.titleEn}
                    fill
                    unoptimized
                    sizes="(max-width: 1024px) 100vw, 60vw"
                    className="object-cover"
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#12100c] via-transparent to-transparent lg:hidden" />
                  <div className="absolute top-4 left-4">
                    <span className="rounded-full border border-gold/40 bg-gold/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-gold backdrop-blur-md">
                      {currentItem.category}
                    </span>
                  </div>
                </div>

                {/* Dossier de Producción y Soluciones Técnicas */}
                <div className="p-6 sm:p-8 flex flex-col justify-between max-h-[85vh] overflow-y-auto">
                  <div>
                    <div className="flex items-center justify-between text-xs text-foreground/50 border-b border-gold/15 pb-3">
                      <span className="flex items-center gap-1.5 font-medium text-gold">
                        <Sparkles className="h-3.5 w-3.5" /> Producción ENIGMA
                      </span>
                      <span>
                        {(selectedIdx ?? 0) + 1} de {shown.length}
                      </span>
                    </div>

                    <h2 className="mt-4 font-display text-2xl sm:text-3xl font-bold text-foreground">
                      {lang === "es" ? currentItem.titleEs : currentItem.titleEn}
                    </h2>

                    <div className="mt-4 space-y-2 text-xs sm:text-sm text-foreground/80">
                      <div className="flex items-start gap-2">
                        <MapPin className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                        <span className="font-medium text-foreground">
                          {lang === "es" ? currentMeta.venueEs : currentMeta.venueEn}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-foreground/60">
                        <Calendar className="h-4 w-4 text-gold shrink-0" />
                        <span>Temporada: {currentMeta.year} · Aforo: {currentMeta.attendance}</span>
                      </div>
                    </div>

                    {/* Ficha técnica desplegada */}
                    <div className="mt-6 rounded-2xl border border-gold/20 bg-[#181510] p-4 space-y-3">
                      <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold">
                        {lang === "es" ? "Producción técnica desplegada" : "Technical production deployed"}
                      </h4>
                      <div className="space-y-2.5 text-xs text-foreground/75">
                        <div className="flex items-start gap-2.5">
                          <Volume2 className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                          <span><strong>Audio:</strong> {currentMeta.sound}</span>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <Sparkles className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                          <span><strong>Iluminación:</strong> {currentMeta.lighting}</span>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <Tv className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                          <span><strong>Video & LED:</strong> {currentMeta.video}</span>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <Flame className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                          <span><strong>Efectos especiales:</strong> {currentMeta.fx}</span>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <Layers className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                          <span><strong>Montaje & Rigging:</strong> {currentMeta.rigging}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Botón de acción */}
                  <div className="mt-6 pt-4 border-t border-gold/15">
                    <Button
                      asChild
                      className="w-full rounded-full bg-gold py-3 text-xs sm:text-sm font-bold text-ink hover:bg-gold-light transition shadow-lg"
                    >
                      <Link href="/cotizador">
                        {lang === "es" ? "Cotizar producción similar para mi evento" : "Quote similar production for my event"}
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
