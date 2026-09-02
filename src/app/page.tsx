"use client";

import { MessageCircle } from "lucide-react";
import { SiteHeader } from "@/components/site/header";
import { Hero } from "@/components/site/hero";
import { Services } from "@/components/site/services";
import { Gallery } from "@/components/site/gallery";
import { Quoter } from "@/components/site/quoter";
import { Contact } from "@/components/site/contact";
import { SiteFooter } from "@/components/site/footer";
import { useLang } from "@/components/lang-provider";
import { waLink } from "@/lib/site-config";

export default function Home() {
  const { lang } = useLang();

  // Desde "Lo quiero en mi evento" en servicios → preselecciona y baja al cotizador
  const wantService = (slug: string) => {
    window.dispatchEvent(new CustomEvent("enigma-preselect-service", { detail: slug }));
    document.querySelector("#cotiza")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="flex flex-col min-h-screen">
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <Services onWantService={wantService} />
        <Gallery />
        <Quoter />
        <Contact />
      </main>
      <SiteFooter />

      {/* Botón flotante de WhatsApp */}
      <a
        href={waLink(lang === "es" ? "¡Hola ENIGMA! Quiero cotizar un evento." : "Hi ENIGMA! I'd like a quote for an event.")}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp"
        className="fixed bottom-5 right-5 z-40 h-14 w-14 rounded-full bg-gold text-[#0b0a08] shadow-[0_4px_24px_rgba(201,162,39,0.45)] flex items-center justify-center hover:bg-gold-light hover:scale-105 transition-all"
      >
        <MessageCircle className="w-7 h-7" aria-hidden />
      </a>
    </div>
  );
}
