"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { SectionHeading } from "@/components/site/section-heading";
import { Reveal, Stagger, StaggerItem } from "@/components/site/reveal";
import { useLang } from "@/components/lang-provider";

interface Item {
  id: number;
  url: string;
  category: string;
  titleEs: string;
  titleEn: string;
  active?: boolean;
}

/** Tira resumen de la galería en el home (mosaico compacto → /galeria). */
export function GalleryStrip() {
  const { lang, t } = useLang();
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    let alive = true;
    fetch("/api/gallery", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (alive && d?.items) setItems((d.items as Item[]).filter((x) => x.active !== false).slice(0, 12));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const span = (i: number) => {
    switch (i) {
      case 0:
        // Foto vertical (Santos de Piedra)
        return "lg:row-span-2";
      case 1:
        // Foto panorámica (Sofitel Barú recepción circular)
        return "lg:col-span-2";
      case 5:
        // Foto vertical (Sofitel Barú ceremonia mar)
        return "lg:row-span-2";
      case 7:
        // Foto panorámica (Casa Cabal pantallas LED)
        return "lg:col-span-2";
      case 9:
        // Foto panorámica (Baluarte concierto)
        return "lg:col-span-2";
      case 10:
        // Foto panorámica (Baluarte banquete luces)
        return "lg:col-span-2";
      default:
        // Fotos estándar 1x1
        return "";
    }
  };

  return (
    <section className="container mx-auto px-4 py-20 sm:py-24">
      <SectionHeading
        kicker={t.home.galleryKicker}
        title={t.home.galleryTitle}
        subtitle={t.home.gallerySubtitle}
      />
      <Stagger className="mt-12 grid auto-rows-[180px] grid-cols-2 gap-3 sm:auto-rows-[200px] md:grid-cols-4 md:auto-rows-[210px] lg:grid-cols-6 lg:auto-rows-[220px] grid-flow-dense">
        {items.map((it, i) => (
          <StaggerItem key={it.id} className={`relative overflow-hidden rounded-xl ${span(i)}`}>
            <Link href="/galeria" className="group block h-full w-full" aria-label={it.titleEs}>
              <Image
                src={it.url}
                alt={lang === "es" ? it.titleEs : it.titleEn}
                fill
                unoptimized
                sizes="(max-width:768px) 50vw, 25vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a08]/75 via-transparent to-transparent opacity-70 transition-opacity group-hover:opacity-100" />
              <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
                <span className="translate-y-1 text-xs font-medium text-scene-fg/90 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                  {lang === "es" ? it.titleEs : it.titleEn}
                </span>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-gold/50 bg-[#0b0a08]/60 text-gold opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:opacity-100">
                  <Plus className="h-4 w-4" aria-hidden />
                </span>
              </div>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
      <Reveal className="mt-10 text-center" delay={0.1}>
        <Link
          href="/galeria"
          className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-7 py-3 text-sm font-medium text-gold transition-all hover:bg-gold hover:text-ink active:scale-[0.98]"
        >
          {t.home.galleryCta}
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </Reveal>
    </section>
  );
}
