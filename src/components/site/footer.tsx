"use client";

import Image from "next/image";
import Link from "next/link";
import { Instagram, MessageCircle, Phone } from "lucide-react";
import { useLang } from "@/components/lang-provider";
import { waLink, SITE } from "@/lib/site-config";
import { SERVICES, pick } from "@/lib/services-data";

export function SiteFooter() {
  const { t, lang } = useLang();

  return (
    <footer className="mt-auto border-t border-gold/15 bg-surface-2">
      <div className="container mx-auto px-4 py-12">
        <div className="grid gap-10 md:grid-cols-4">
          {/* Marca */}
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-3">
              <span className="relative h-11 w-11">
                <Image src="/images/logo-e.png" alt="ENIGMA logo" fill className="object-contain" sizes="44px" />
              </span>
              <span className="leading-tight">
                <span className="block font-display text-xl font-semibold tracking-[0.22em]">ENIGMA</span>
                <span className="block text-[10px] uppercase tracking-[0.3em] text-gold/80">Producciones</span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-foreground/60">{t.footer.tagline}</p>
            <div className="mt-5 flex items-center gap-3">
              <a
                href={waLink(lang === "es" ? "¡Hola ENIGMA!" : "Hi ENIGMA!")}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/30 text-gold transition-colors hover:bg-gold hover:text-ink"
              >
                <MessageCircle className="h-4 w-4" aria-hidden />
              </a>
              <a
                href={SITE.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/30 text-gold transition-colors hover:bg-gold hover:text-ink"
              >
                <Instagram className="h-4 w-4" aria-hidden />
              </a>
              <a
                href={`tel:${SITE.phoneRaw}`}
                aria-label={SITE.phone}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/30 text-gold transition-colors hover:bg-gold hover:text-ink"
              >
                <Phone className="h-4 w-4" aria-hidden />
              </a>
            </div>
          </div>

          {/* Navegación */}
          <nav aria-label={t.footer.nav}>
            <h4 className="text-xs uppercase tracking-[0.25em] text-gold">{t.footer.explore}</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { href: "/", label: t.nav.home },
                { href: "/servicios", label: t.nav.services },
                { href: "/galeria", label: t.nav.gallery },
                { href: "/nosotros", label: t.nav.about },
                { href: "/cotizador", label: t.nav.quoter },
                { href: "/contacto", label: t.nav.contact },
              ].map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="text-foreground/65 transition-colors hover:text-gold">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Servicios + contacto */}
          <div>
            <h4 className="text-xs uppercase tracking-[0.25em] text-gold">{t.footer.services}</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              {SERVICES.map((s) => (
                <li key={s.slug}>
                  <Link href={`/servicios/${s.slug}`} className="text-foreground/65 transition-colors hover:text-gold">
                    {pick(s.name, lang)}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-foreground/45">
              {SITE.phone} · {SITE.phoneSecondary}
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-gold/10 pt-6 sm:flex-row">
          <p className="text-xs text-muted-foreground" suppressHydrationWarning>
            © 2026 ENIGMA Producciones · {t.footer.rights}
          </p>
          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <Link href="/about" className="transition-colors hover:text-gold">
              {lang === "es" ? "Quiénes Somos (About)" : "About Us"}
            </Link>
            <span>·</span>
            <Link href="/terminos" className="transition-colors hover:text-gold">Términos y Condiciones</Link>
            <span>·</span>
            <Link href="/privacidad" className="transition-colors hover:text-gold">Política de Privacidad</Link>
            <span>·</span>
            <Link href="/aviso-legal" className="transition-colors hover:text-gold">Aviso Legal</Link>
            <span>·</span>
            <Link href="/cookies" className="transition-colors hover:text-gold">Política de Cookies</Link>
          </div>
          <p className="text-xs text-muted-foreground">{t.footer.madeIn}</p>
        </div>

        {/* Herramienta declarativa WebMCP para agentes del navegador */}
        <form
          action="/cotizador"
          method="get"
          className="sr-only"
          {...({
            toolname: "request_event_quote",
            tooldescription:
              "Solicitar cotización o consultar servicios de producción técnica de eventos en Cartagena con ENIGMA Producciones",
          } as Record<string, string>)}
        >
          <input type="text" name="eventType" defaultValue="" placeholder="Tipo de evento" />
          <button type="submit">Cotizar</button>
        </form>
      </div>
    </footer>
  );
}
