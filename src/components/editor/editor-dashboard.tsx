"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ExternalLink,
  FileText,
  Images,
  Inbox,
  LayoutGrid,
  LogOut,
  Palette,
  Pencil,
  Sparkles,
  Eye,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/toaster";
import { useToast } from "@/hooks/use-toast";
import { TextsManager } from "@/components/editor/texts-manager";
import { DesignManager } from "@/components/editor/design-manager";
import { AnimationsManager } from "@/components/editor/animations-manager";
import { SectionsManager } from "@/components/editor/sections-manager";
import { ServicesManager } from "@/components/editor/services-manager";
import { GalleryManager } from "@/components/editor/gallery-manager";
import { LeadsManager } from "@/components/editor/leads-manager";
import { cn } from "@/lib/utils";

type Section = "inicio" | "textos" | "diseno" | "animaciones" | "secciones" | "servicios" | "galeria" | "leads";

const NAV: { id: Section; label: string; icon: typeof ExternalLink }[] = [
  { id: "inicio", label: "Inicio", icon: LayoutGrid },
  { id: "textos", label: "Textos", icon: FileText },
  { id: "diseno", label: "Diseño", icon: Palette },
  { id: "animaciones", label: "Animaciones", icon: Sparkles },
  { id: "secciones", label: "Secciones", icon: Eye },
  { id: "servicios", label: "Servicios", icon: Pencil },
  { id: "galeria", label: "Galería", icon: Images },
  { id: "leads", label: "Cotizaciones", icon: Inbox },
];

/** Panel completo del editor — corre en su propia ventana (/editor). */
export function EditorDashboard() {
  const router = useRouter();
  const { toast } = useToast();
  const [section, setSection] = useState<Section>("inicio");

  // El editor siempre se ve en tema oscuro (independiente del tema del sitio)
  useEffect(() => {
    const el = document.documentElement;
    el.classList.remove("light");
    el.classList.add("dark");
    el.style.colorScheme = "dark";
  }, []);

  const logout = async () => {
    try {
      await fetch("/api/admin/logout", { method: "DELETE" });
    } catch {}
    router.refresh();
  };

  const openSite = (withEdit: boolean) => {
    const url = withEdit ? "/?edit=1" : "/";
    window.open(url, "_blank", "noopener");
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Toaster />

      {/* Barra superior */}
      <header className="sticky top-0 z-40 border-b border-gold/15 bg-card/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[1500px] items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-3">
            <span className="font-serif text-lg font-semibold tracking-wide text-gold">ENIGMA</span>
            <span className="hidden text-sm text-muted-foreground sm:inline">· Editor del sitio</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => openSite(false)} className="rounded-full border-gold/30 text-foreground/80">
              <ExternalLink className="mr-1 h-3.5 w-3.5" aria-hidden /> Ver sitio
            </Button>
            <Button size="sm" onClick={() => openSite(true)} className="rounded-full bg-gold font-semibold text-ink hover:bg-gold-light">
              <Pencil className="mr-1 h-3.5 w-3.5" aria-hidden /> Editar en vivo
            </Button>
            <Button variant="outline" size="sm" onClick={() => void logout()} className="rounded-full border-gold/30 text-foreground/70">
              <LogOut className="mr-1 h-3.5 w-3.5" aria-hidden /> Salir
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1500px]">
        {/* Menú lateral (escritorio) */}
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-56 shrink-0 overflow-y-auto border-r border-gold/10 p-3 md:block">
          <nav className="space-y-1">
            {NAV.map((item) => (
              <button
                key={item.id}
                onClick={() => setSection(item.id)}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm transition-colors",
                  section === item.id ? "bg-gold/15 font-medium text-gold" : "text-foreground/70 hover:bg-muted hover:text-foreground",
                )}
                aria-current={section === item.id ? "page" : undefined}
              >
                <item.icon className="h-4 w-4 shrink-0" aria-hidden />
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Contenido */}
        <main className="min-w-0 flex-1 px-4 pb-16 pt-6 md:px-8">
          {/* Navegación móvil */}
          <div className="mb-5 flex gap-2 overflow-x-auto pb-1 md:hidden">
            {NAV.map((item) => (
              <button
                key={item.id}
                onClick={() => setSection(item.id)}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs transition-colors",
                  section === item.id ? "border-gold bg-gold/15 text-gold" : "border-gold/20 text-foreground/70",
                )}
              >
                <item.icon className="h-3.5 w-3.5" aria-hidden />
                {item.label}
              </button>
            ))}
          </div>

          {section === "inicio" && <Inicio onGo={setSection} />}
          {section === "textos" && <TextsManager />}
          {section === "diseno" && <DesignManager />}
          {section === "animaciones" && <AnimationsManager />}
          {section === "secciones" && <SectionsManager />}
          {section === "servicios" && <ServicesManager />}
          {section === "galeria" && <GalleryManager />}
          {section === "leads" && <LeadsManager />}
        </main>
      </div>
    </div>
  );
}

function Inicio({ onGo }: { onGo: (s: Section) => void }) {
  const cards: { id: Section; title: string; desc: string }[] = [
    { id: "textos", title: "Textos", desc: "Edita cualquier palabra del sitio en español e inglés, con autoguardado." },
    { id: "diseno", title: "Diseño", desc: "Color dorado, fondos, tipografías, logo y datos de contacto." },
    { id: "animaciones", title: "Animaciones", desc: "Asigna efectos predeterminados o créalos con IA para cada elemento." },
    { id: "secciones", title: "Secciones", desc: "Muestra u oculta bloques completos de cada página." },
    { id: "servicios", title: "Servicios", desc: "Administra el catálogo de servicios." },
    { id: "galeria", title: "Galería", desc: "Añade, oculta o elimina fotos del portafolio." },
    { id: "leads", title: "Cotizaciones", desc: "Revisa y gestiona las solicitudes de clientes." },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-gold/25 bg-gradient-to-br from-gold/10 to-transparent p-6">
        <h1 className="font-serif text-3xl font-semibold text-gold">Editor del sitio</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-foreground/70">
          Desde esta ventana controlas todo el contenido y la apariencia de ENIGMA Producciones. Usa
          <strong className="text-gold"> «Editar en vivo»</strong> para abrir el sitio y hacer clic directamente sobre
          los textos con borde dorado; todo se guarda en la base de datos al instante y los visitantes lo ven de inmediato.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <button
            key={c.id}
            onClick={() => onGo(c.id)}
            className="rounded-xl border border-gold/15 bg-muted/30 p-4 text-left transition-colors hover:border-gold/40 hover:bg-muted/60"
          >
            <p className="font-medium text-foreground">{c.title}</p>
            <p className="mt-1 text-sm text-muted-foreground">{c.desc}</p>
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-gold/15 bg-muted/20 p-5 text-sm leading-relaxed text-foreground/70">
        <p className="font-medium text-gold">¿Cómo funciona el guardado?</p>
        <p className="mt-2">
          Cada cambio (textos, diseño, animaciones, secciones) se escribe en la base de datos SQLite del sitio mediante
          llamadas autenticadas con tu sesión — que ahora dura <strong>7 días</strong> — así que ya no se pierden
          guardados por expiración de sesión. Si un guardado falla, verás el error claramente en rojo en lugar de
          perderlo en silencio.
        </p>
      </div>
    </div>
  );
}
