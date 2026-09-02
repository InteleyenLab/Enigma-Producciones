"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { PageHero } from "@/components/site/page-hero";
import { CtaBanner } from "@/components/site/cta-banner";
import { Stagger, StaggerItem } from "@/components/site/reveal";
import { useLang } from "@/components/lang-provider";
import { cn } from "@/lib/utils";

interface Item {
  id: number;
  url: string;
  category: string;
  titleEs: string;
  titleEn: string;
  active?: boolean;
}

export default function GaleriaPage() {
  const { lang, t } = useLang();
  const [items, setItems] = useState<Item[]>([]);
  const [filter, setFilter] = useState("todos");
  const [lightbox, setLightbox] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/gallery")
      .then((r) => r.json())
      .then((d) => {
        if (alive && d?.items) setItems((d.items as Item[]).filter((x) => x.active !== false));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const filters = useMemo(
    () => [
      { key: "todos", label: t.gallery.all },
      { key: "bodas", label: t.gallery.bodas },
      { key: "quinceaneras", label: t.gallery.quinceaneras },
      { key: "grados", label: t.gallery.grados },
      { key: "corporativos", label: t.gallery.corporativos },
    ],
    [t]
  );

  const shown = filter === "todos" ? items : items.filter((i) => i.category === filter);

  const next = useCallback(
    () => setLightbox((i) => (i === null ? null : (i + 1) % shown.length)),
    [shown.length]
  );
  const prev = useCallback(
    () => setLightbox((i) => (i === null ? null : (i - 1 + shown.length) % shown.length)),
    [shown.length]
  );

  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [lightbox, next, prev]);

  const span = (i: number) =>
    i % 6 === 0 ? "md:row-span-2" : i % 6 === 3 ? "md:col-span-2" : "";

  const current = lightbox !== null ? shown[lightbox] : null;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <PageHero
          kicker={t.gallery.kicker}
          title={t.gallery.title}
          subtitle={t.gallery.subtitle}
          image="/images/gallery/portafolio_p8_3.jpg"
          backHref="/"
          backLabel={t.nav.home}
        />

        <section className="container mx-auto px-4 py-14 sm:py-16">
          {/* Filtros */}
          <div className="mb-10 flex flex-wrap items-center justify-center gap-2">
            {filters.map((f) => (
              <button
                key={f.key}
                onClick={() => {
                  setFilter(f.key);
                  setLightbox(null);
                }}
                className={cn(
                  "rounded-full border px-5 py-2 text-sm transition-all",
                  filter === f.key
                    ? "border-gold bg-gold font-semibold text-ink"
                    : "border-gold/30 text-foreground/70 hover:border-gold/60 hover:text-gold"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Mosaico */}
          {shown.length === 0 ? (
            <p className="py-16 text-center text-foreground/50">{t.gallery.empty}</p>
          ) : (
            <Stagger className="grid auto-rows-[190px] grid-cols-2 gap-3 sm:auto-rows-[230px] md:grid-cols-4">
              {shown.map((it, i) => (
                <StaggerItem key={it.id} className={cn("relative", span(i))}>
                  <button
                    onClick={() => setLightbox(i)}
                    className="group relative block h-full w-full overflow-hidden rounded-xl"
                    aria-label={lang === "es" ? it.titleEs : it.titleEn}
                  >
                    <Image
                      src={it.url}
                      alt={lang === "es" ? it.titleEs : it.titleEn}
                      fill
                      sizes="(max-width:768px) 50vw, 25vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a08]/80 via-transparent to-transparent opacity-60 transition-opacity group-hover:opacity-100" />
                    <span className="absolute bottom-3 left-3 right-3 translate-y-2 text-left text-xs font-medium text-scene-fg/90 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      {lang === "es" ? it.titleEs : it.titleEn}
                    </span>
                  </button>
                </StaggerItem>
              ))}
            </Stagger>
          )}
        </section>

        <CtaBanner
          title={t.gallery.ctaTitle}
          text={t.gallery.ctaText}
          primaryLabel={t.gallery.ctaButton}
        />
      </main>
      <SiteFooter />

      {/* Lightbox */}
      <AnimatePresence>
        {current && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#050403]/96 p-4 backdrop-blur-sm"
            onClick={() => setLightbox(null)}
            role="dialog"
            aria-modal="true"
          >
            <button
              className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 text-gold transition-colors hover:bg-gold hover:text-ink"
              onClick={() => setLightbox(null)}
              aria-label={t.gallery.close}
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
            {shown.length > 1 && (
              <>
                <button
                  className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-gold/40 text-gold transition-colors hover:bg-gold hover:text-ink sm:left-6"
                  onClick={(e) => {
                    e.stopPropagation();
                    prev();
                  }}
                  aria-label={t.gallery.prev}
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden />
                </button>
                <button
                  className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-gold/40 text-gold transition-colors hover:bg-gold hover:text-ink sm:right-6"
                  onClick={(e) => {
                    e.stopPropagation();
                    next();
                  }}
                  aria-label={t.gallery.next}
                >
                  <ChevronRight className="h-5 w-5" aria-hidden />
                </button>
              </>
            )}
            <motion.figure
              key={current.id}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35 }}
              className="relative max-h-[86svh] w-full max-w-5xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-gold/20">
                <Image
                  src={current.url}
                  alt={lang === "es" ? current.titleEs : current.titleEn}
                  fill
                  sizes="90vw"
                  className="object-cover"
                  priority
                />
              </div>
              <figcaption className="mt-4 flex items-center justify-between text-sm">
                <span className="font-display text-scene-fg/90">
                  {lang === "es" ? current.titleEs : current.titleEn}
                </span>
                <span className="text-xs tracking-widest text-gold">
                  {(lightbox ?? 0) + 1} / {shown.length}
                </span>
              </figcaption>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
