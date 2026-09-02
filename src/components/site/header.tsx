"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Menu, Languages, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { useLang } from "@/components/lang-provider";
import { SITE, waLink } from "@/lib/site-config";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "#servicios", key: "services" },
  { href: "#galeria", key: "gallery" },
  { href: "#cotiza", key: "quoter" },
  { href: "#contacto", key: "contact" },
] as const;

export function SiteHeader() {
  const { lang, t, setLang } = useLang();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (href: string) => {
    setOpen(false);
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header
      className={cn(
        "fixed top-0 inset-x-0 z-50 transition-all duration-300",
        scrolled ? "bg-[#0b0a08]/90 backdrop-blur-md border-b border-gold/20 py-2" : "bg-transparent py-4"
      )}
    >
      <div className="container mx-auto px-4 flex items-center justify-between gap-3">
        {/* Logo */}
        <a href="#" className="flex items-center gap-3 shrink-0" aria-label={SITE.name}>
          <span className="relative w-10 h-10 md:w-11 md:h-11">
            <Image src="/images/logo-e.png" alt="ENIGMA logo" fill className="object-contain" sizes="44px" />
          </span>
          <span className="hidden sm:block leading-tight">
            <span className="block font-display text-lg tracking-[0.22em] text-foreground font-semibold">ENIGMA</span>
            <span className="block text-[10px] tracking-[0.3em] text-gold/80 uppercase">Producciones</span>
          </span>
        </a>

        {/* Navegación desktop */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Principal">
          {NAV.map((n) => (
            <button
              key={n.key}
              onClick={() => go(n.href)}
              className="text-sm tracking-wide text-foreground/80 hover:text-gold transition-colors uppercase"
            >
              {t.nav[n.key]}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {/* Toggle idioma */}
          <button
            onClick={() => setLang(lang === "es" ? "en" : "es")}
            className="flex items-center gap-1.5 rounded-full border border-gold/30 px-3 h-9 text-xs font-medium text-gold hover:bg-gold/10 transition-colors"
            aria-label={lang === "es" ? "Switch to English" : "Cambiar a español"}
          >
            <Languages className="w-4 h-4" aria-hidden />
            {lang === "es" ? "ES" : "EN"}
          </button>

          {/* CTA WhatsApp desktop */}
          <Button
            asChild
            className="hidden md:inline-flex bg-gold hover:bg-gold-light text-[#0b0a08] font-semibold rounded-full h-9 px-4 text-sm"
          >
            <a
              href={waLink(lang === "es" ? "¡Hola ENIGMA! Quiero cotizar un evento." : "Hi ENIGMA! I'd like a quote for an event.")}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="w-4 h-4 mr-1.5" aria-hidden />
              {t.nav.cta}
            </a>
          </Button>

          {/* Menú móvil */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="outline" size="icon" className="border-gold/40 text-gold hover:bg-gold/10" aria-label="Abrir menú">
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="bg-[#0b0a08] border-gold/20 w-72">
              <SheetTitle className="font-display tracking-[0.25em] text-gold">ENIGMA</SheetTitle>
              <nav className="mt-8 flex flex-col gap-1" aria-label="Móvil">
                {NAV.map((n) => (
                  <button
                    key={n.key}
                    onClick={() => go(n.href)}
                    className="text-left px-3 py-3 rounded-md text-foreground/85 hover:text-gold hover:bg-gold/5 transition-colors uppercase tracking-wide text-sm"
                  >
                    {t.nav[n.key]}
                  </button>
                ))}
                <div className="mt-4">
                  <Button
                    asChild
                    className="w-full bg-gold hover:bg-gold-light text-[#0b0a08] font-semibold rounded-full"
                  >
                    <a
                      href={waLink(lang === "es" ? "¡Hola ENIGMA! Quiero cotizar un evento." : "Hi ENIGMA! I'd like a quote for an event.")}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageCircle className="w-4 h-4 mr-1.5" aria-hidden />
                      {t.nav.cta}
                    </a>
                  </Button>
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
