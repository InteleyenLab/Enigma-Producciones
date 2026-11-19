"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, Languages, MessageCircle, LogIn, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { useLang } from "@/components/lang-provider";
import { waLink } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import { getClientSessionToken, withInternalSession } from "@/lib/interno-client";

/** Header con navegación por páginas, estado scrolled y ruta activa. */
export function SiteHeader() {
  const { lang, t, setLang } = useLang();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [sessionOk, setSessionOk] = useState(false);
  const pathname = usePathname();

  // ¿Hay sesión activa del cotizador privado? (botón inteligente)
  useEffect(() => {
    let alive = true;
    const token = getClientSessionToken();
    const url = token ? `/api/interno/session?s=${encodeURIComponent(token)}` : "/api/interno/session";
    fetch(url, { cache: "no-store", headers: token ? { Authorization: `Bearer ${token}` } : {} })
      .then((r) => (r.ok ? r.json() : { authenticated: false }))
      .then((d) => {
        if (alive) setSessionOk(Boolean(d?.authenticated));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const NAV = [
    { href: "/servicios", label: t.nav.services },
    { href: "/galeria", label: t.nav.gallery },
    { href: "/nosotros", label: t.nav.about },
    { href: "/contacto", label: t.nav.contact },
  ] as const;

  return (
    <header
      className={cn(
        "fixed top-0 inset-x-0 z-50 transition-all duration-300",
        scrolled ? "border-b border-gold/20 bg-background/92 py-2 backdrop-blur-md" : "bg-transparent py-4"
      )}
    >
      <div className="container mx-auto flex items-center justify-between gap-3 px-4">
        {/* Logo */}
        <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="ENIGMA Producciones">
          <span className="relative h-10 w-10 md:h-11 md:w-11">
            <Image src="/images/logo-e.png" alt="ENIGMA logo" fill className="object-contain" sizes="44px" />
          </span>
          <span className="hidden leading-tight sm:block">
            <span
              className={cn(
                "block font-display text-lg font-semibold tracking-[0.22em] transition-colors",
                scrolled ? "text-foreground" : "text-scene-fg"
              )}
            >
              ENIGMA
            </span>
            <span className="block text-[10px] uppercase tracking-[0.3em] text-gold/80">Producciones</span>
          </span>
        </Link>

        {/* Navegación desktop */}
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Principal">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={cn(
                "text-sm uppercase tracking-wide transition-colors hover:text-gold",
                pathname.startsWith(n.href)
                  ? "text-gold font-medium"
                  : scrolled
                    ? "text-foreground/80"
                    : "text-scene-fg/85"
              )}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {/* Toggle idioma */}
          <button
            type="button"
            onClick={() => setLang(lang === "es" ? "en" : "es")}
            className="flex h-9 items-center gap-1.5 rounded-full border border-gold/30 px-3 text-xs font-medium text-gold transition-all duration-150 hover:bg-gold/10 active:scale-95 cursor-pointer"
            aria-label={lang === "es" ? "Switch to English" : "Cambiar a español"}
          >
            <Languages className="h-4 w-4" aria-hidden />
            {lang === "es" ? "ES" : "EN"}
          </button>

          {/* CTA directo al cotizador público */}
          <Button
            asChild
            className="hidden h-9 rounded-full bg-gold px-4 text-xs font-bold text-ink shadow-sm transition-transform duration-150 hover:bg-gold-light active:scale-95 sm:inline-flex"
          >
            <Link href="/cotizador">
              {t.nav.cta}
            </Link>
          </Button>

          {/* Acceso Cotizador privado / panel interno */}
          <Button
            asChild
            variant="ghost"
            className={cn(
              "hidden h-9 rounded-full border border-gold/30 px-3 text-xs font-medium text-gold/80 transition-transform duration-150 hover:bg-gold/10 hover:text-gold active:scale-95 md:inline-flex",
              sessionOk && "border-gold bg-gold/15 text-gold font-semibold"
            )}
            title={sessionOk ? "Panel privado de cotizaciones" : "Acceso administrativo /interno"}
          >
            <Link href={sessionOk ? withInternalSession("/interno/dashboard") : "/interno"}>
              {sessionOk ? (
                <LockKeyhole className="mr-1 h-3.5 w-3.5" aria-hidden />
              ) : (
                <LogIn className="mr-1 h-3.5 w-3.5" aria-hidden />
              )}
              {sessionOk ? t.nav.privatePanel : t.nav.login}
            </Link>
          </Button>

          {/* Menú móvil */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild className="lg:hidden">
              <Button variant="outline" size="icon" className="border-gold/40 text-gold hover:bg-gold/10" aria-label="Abrir menú">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 border-gold/20 bg-card">
              <SheetTitle className="font-display tracking-[0.25em] text-gold">ENIGMA</SheetTitle>
              <nav className="mt-8 flex flex-col gap-1" aria-label="Móvil">
                {[{ href: "/", label: t.nav.home }, ...NAV].map((n) => (
                  <Link
                    key={n.href}
                    href={n.href}
                    className={cn(
                      "rounded-md px-3 py-3 text-sm uppercase tracking-wide transition-colors hover:bg-gold/5 hover:text-gold",
                      pathname === n.href ? "text-gold" : "text-foreground/85"
                    )}
                  >
                    {n.label}
                  </Link>
                ))}
                {/* Acceso cotizador privado (login) — también en móvil */}
                <Link
                  href={sessionOk ? withInternalSession("/interno/dashboard") : "/interno"}
                  className="mt-3 flex items-center gap-2 rounded-md border border-gold/25 px-3 py-3 text-sm uppercase tracking-wide text-gold transition-colors hover:bg-gold/5"
                >
                  {sessionOk ? (
                    <LockKeyhole className="h-4 w-4" aria-hidden />
                  ) : (
                    <LogIn className="h-4 w-4" aria-hidden />
                  )}
                  {sessionOk ? t.nav.privatePanel : t.nav.login}
                </Link>
                <div className="mt-4 flex items-center justify-between gap-2">
                  <span className="text-xs uppercase tracking-wider text-muted-foreground">Idioma</span>
                  <button
                    onClick={() => setLang(lang === "es" ? "en" : "es")}
                    className="flex h-9 items-center gap-1.5 rounded-full border border-gold/30 px-3 text-xs font-medium text-gold transition-colors hover:bg-gold/10"
                    aria-label={lang === "es" ? "Switch to English" : "Cambiar a español"}
                  >
                    <Languages className="h-4 w-4" aria-hidden />
                    {lang === "es" ? "Español (ES)" : "English (EN)"}
                  </button>
                </div>
                <div className="mt-4">
                  <Button asChild className="w-full rounded-full bg-gold font-semibold text-ink hover:bg-gold-light">
                    <a
                      href={waLink(
                        lang === "es" ? "¡Hola ENIGMA! Quiero cotizar un evento." : "Hi ENIGMA! I'd like a quote for an event."
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageCircle className="mr-1.5 h-4 w-4" aria-hidden />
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
