"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { useLang } from "@/components/lang-provider";
import { cn } from "@/lib/utils";

interface GalleryDto {
  id: string;
  url: string;
  category: string;
  titleEs: string;
  titleEn: string;
  order: number;
  active: boolean;
}

const CATS = ["todos", "bodas", "quinceaneras", "corporativos"] as const;
type Cat = (typeof CATS)[number];

export function Gallery() {
  const { lang, t } = useLang();
  const [items, setItems] = useState<GalleryDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [cat, setCat] = useState<Cat>("todos");
  const [lightbox, setLightbox] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/gallery")
      .then((r) => r.json())
      .then((d) => {
        if (alive && Array.isArray(d.items)) setItems(d.items);
      })
      .catch(() => {})
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const filtered = cat === "todos" ? items : items.filter((i) => i.category === cat);

  const close = useCallback(() => setLightbox(null), []);
  const next = useCallback(
    () => setLightbox((v) => (v === null ? null : (v + 1) % filtered.length)),
    [filtered.length]
  );
  const prev = useCallback(
    () => setLightbox((v) => (v === null ? null : (v - 1 + filtered.length) % filtered.length)),
    [filtered.length]
  );

  // Navegación con teclado en lightbox
  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [lightbox, close, next, prev]);

  const title = (i: GalleryDto) => (lang === "es" ? i.titleEs : i.titleEn);

  return (
    <section id="galeria" className="py-20 sm:py-28 bg-[#0e0c09] relative" aria-label={t.gallery.kicker}>
      <div className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs tracking-[0.3em] uppercase text-gold">{t.gallery.kicker}</p>
          <h2 className="mt-3 font-display text-3xl sm:text-5xl font-semibold">{t.gallery.title}</h2>
          <div className="gold-line w-24 mx-auto mt-6" />
          <p className="mt-6 text-foreground/70 leading-relaxed">{t.gallery.subtitle}</p>
        </div>

        {/* Filtros */}
        <div className="mt-10 flex flex-wrap justify-center gap-2.5" role="tablist" aria-label="Filtrar galería">
          {CATS.map((c) => (
            <button
              key={c}
              role="tab"
              aria-selected={cat === c}
              onClick={() => {
                setCat(c);
                setLightbox(null);
              }}
              className={cn(
                "rounded-full px-5 h-10 text-sm tracking-wide transition-all border",
                cat === c
                  ? "bg-gold text-[#0b0a08] border-gold font-semibold"
                  : "border-gold/30 text-foreground/70 hover:border-gold/60 hover:text-gold"
              )}
            >
              {c === "todos" ? t.gallery.all : t.gallery[c]}
            </button>
          ))}
        </div>

        {/* Grid mosaico */}
        <div className="mt-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 auto-rows-[180px] sm:auto-rows-[220px] gap-3">
          {loading &&
            Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="rounded-lg bg-gold/5 animate-pulse" />
            ))}

          {!loading &&
            filtered.map((item, idx) => (
              <motion.button
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.03, 0.3) }}
                onClick={() => setLightbox(idx)}
                className={cn(
                  "group relative rounded-lg overflow-hidden cursor-zoom-in",
                  idx % 6 === 0 && "row-span-2", // mosaico dinámico
                  idx % 6 === 3 && "col-span-2"
                )}
                aria-label={`Ver: ${title(item)}`}
              >
                <Image
                  src={item.url}
                  alt={title(item)}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                  sizes="(max-width: 768px) 50vw, 25vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a08]/90 via-transparent to-transparent opacity-70 group-hover:opacity-100 transition-opacity" />
                <div className="absolute bottom-0 inset-x-0 p-3 text-left">
                  <p className="text-sm font-medium text-foreground/95 leading-snug">{title(item)}</p>
                  <p className="text-[11px] uppercase tracking-widest text-gold mt-0.5">{t.gallery[item.category as Cat] ?? item.category}</p>
                </div>
                <span className="absolute top-3 right-3 h-8 w-8 rounded-full bg-[#0b0a08]/60 backdrop-blur border border-gold/30 items-center justify-center text-gold hidden group-hover:flex">
                  <Expand className="w-4 h-4" aria-hidden />
                </span>
              </motion.button>
            ))}
        </div>

        {!loading && filtered.length === 0 && (
          <p className="mt-12 text-center text-muted-foreground">{t.gallery.empty}</p>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox !== null && filtered[lightbox] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] bg-[#0b0a08]/95 backdrop-blur-sm flex items-center justify-center"
            onClick={close}
            role="dialog"
            aria-modal="true"
            aria-label={title(filtered[lightbox])}
          >
            <button
              onClick={close}
              className="absolute top-4 right-4 h-11 w-11 rounded-full border border-gold/40 text-gold hover:bg-gold/10 flex items-center justify-center"
              aria-label="Cerrar"
            >
              <X className="w-5 h-5" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                prev();
              }}
              className="absolute left-3 sm:left-6 h-11 w-11 rounded-full border border-gold/40 text-gold hover:bg-gold/10 flex items-center justify-center"
              aria-label="Anterior"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                next();
              }}
              className="absolute right-3 sm:right-6 h-11 w-11 rounded-full border border-gold/40 text-gold hover:bg-gold/10 flex items-center justify-center"
              aria-label="Siguiente"
            >
              <ChevronRight className="w-6 h-6" />
            </button>

            <motion.figure
              key={filtered[lightbox].id}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative w-[92vw] h-[76vh] sm:w-[80vw] sm:h-[82vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={filtered[lightbox].url}
                alt={title(filtered[lightbox])}
                fill
                className="object-contain"
                sizes="92vw"
                priority
              />
              <figcaption className="absolute bottom-0 inset-x-0 text-center pb-4">
                <p className="font-display text-lg text-foreground">{title(filtered[lightbox])}</p>
                <p className="text-xs uppercase tracking-[0.25em] text-gold mt-1">
                  {lightbox + 1} / {filtered.length}
                </p>
              </figcaption>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
