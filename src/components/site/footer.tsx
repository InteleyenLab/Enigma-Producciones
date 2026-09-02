"use client";

import Image from "next/image";
import { Instagram, MessageCircle, Phone, Globe } from "lucide-react";
import { useLang } from "@/components/lang-provider";
import { SITE, waLink } from "@/lib/site-config";
import { AdminDialog } from "@/components/site/admin-dialog";

export function SiteFooter() {
  const { t, lang } = useLang();

  const go = (sel: string) => document.querySelector(sel)?.scrollIntoView({ behavior: "smooth" });

  return (
    <footer className="mt-auto border-t border-gold/15 bg-[#080706]">
      <div className="container mx-auto px-4 py-12">
        <div className="grid gap-10 md:grid-cols-4">
          {/* Marca */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-3">
              <span className="relative w-11 h-11">
                <Image src="/images/logo-e.png" alt="ENIGMA logo" fill className="object-contain" sizes="44px" />
              </span>
              <span className="leading-tight">
                <span className="block font-display text-xl tracking-[0.22em] font-semibold">ENIGMA</span>
                <span className="block text-[10px] tracking-[0.3em] text-gold/80 uppercase">Producciones</span>
              </span>
            </div>
            <p className="mt-4 text-sm text-foreground/60 max-w-sm leading-relaxed">{t.footer.tagline}</p>
            <div className="mt-5 flex items-center gap-3">
              <a
                href={waLink(lang === "es" ? "¡Hola ENIGMA!" : "Hi ENIGMA!")}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="h-10 w-10 rounded-full border border-gold/30 flex items-center justify-center text-gold hover:bg-gold hover:text-[#0b0a08] transition-colors"
              >
                <MessageCircle className="w-4.5 h-4.5" aria-hidden />
              </a>
              <a
                href={SITE.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="h-10 w-10 rounded-full border border-gold/30 flex items-center justify-center text-gold hover:bg-gold hover:text-[#0b0a08] transition-colors"
              >
                <Instagram className="w-4.5 h-4.5" aria-hidden />
              </a>
              <a
                href={`tel:${SITE.phoneRaw}`}
                aria-label={SITE.phone}
                className="h-10 w-10 rounded-full border border-gold/30 flex items-center justify-center text-gold hover:bg-gold hover:text-[#0b0a08] transition-colors"
              >
                <Phone className="w-4.5 h-4.5" aria-hidden />
              </a>
              <a
                href={`https://${SITE.website}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={SITE.website}
                className="h-10 w-10 rounded-full border border-gold/30 flex items-center justify-center text-gold hover:bg-gold hover:text-[#0b0a08] transition-colors"
              >
                <Globe className="w-4.5 h-4.5" aria-hidden />
              </a>
            </div>
          </div>

          {/* Navegación */}
          <nav aria-label={t.footer.nav}>
            <h4 className="text-xs uppercase tracking-[0.25em] text-gold">{t.footer.nav}</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><button onClick={() => go("#servicios")} className="text-foreground/65 hover:text-gold transition-colors">{t.nav.services}</button></li>
              <li><button onClick={() => go("#galeria")} className="text-foreground/65 hover:text-gold transition-colors">{t.nav.gallery}</button></li>
              <li><button onClick={() => go("#cotiza")} className="text-foreground/65 hover:text-gold transition-colors">{t.nav.quoter}</button></li>
              <li><button onClick={() => go("#contacto")} className="text-foreground/65 hover:text-gold transition-colors">{t.nav.contact}</button></li>
            </ul>
          </nav>

          {/* Contacto */}
          <div>
            <h4 className="text-xs uppercase tracking-[0.25em] text-gold">{t.footer.contact}</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-foreground/65">
              <li>{SITE.phone}</li>
              <li>@{SITE.instagram}</li>
              <li>{SITE.website}</li>
              <li>{SITE.city}, {SITE.country}</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-gold/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground" suppressHydrationWarning>
            © 2026 ENIGMA Producciones · {t.footer.rights}
          </p>
          <AdminDialog />
        </div>
      </div>
    </footer>
  );
}
