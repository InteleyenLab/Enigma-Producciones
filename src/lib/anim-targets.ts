// Registro de objetivos animables y secciones ocultables.
// Los elementos del sitio llevan data-anim-target="<id>" y los bloques
// completos llevan data-section="<id>"; el editor guarda la configuración
// en SiteSetting bajo "anim.<id>" y "hidden.<id>".

export interface AnimTarget {
  id: string;
  label: string;
  group: string;
}

export const ANIM_TARGETS: AnimTarget[] = [
  { id: "hero.badge", label: "Etiqueta superior", group: "Hero (inicio)" },
  { id: "hero.title", label: "Título principal", group: "Hero (inicio)" },
  { id: "hero.subtitle", label: "Subtítulo", group: "Hero (inicio)" },
  { id: "hero.cta", label: "Botones de acción", group: "Hero (inicio)" },
  { id: "hero.stats", label: "Métricas del hero", group: "Hero (inicio)" },
  { id: "home.marquee", label: "Cinta de servicios", group: "Inicio" },
  { id: "home.intro", label: "Bloque de introducción", group: "Inicio" },
  { id: "home.services", label: "Tarjetas de servicios", group: "Inicio" },
  { id: "home.about", label: "Bloque nosotros", group: "Inicio" },
  { id: "home.gallery", label: "Franja de galería", group: "Inicio" },
  { id: "home.faq", label: "Preguntas frecuentes", group: "Inicio" },
  { id: "home.finalCta", label: "Banner CTA final", group: "Inicio" },
  { id: "home.process", label: "Proceso de trabajo", group: "Páginas internas" },
  { id: "about.values", label: "Bloque de valores", group: "Páginas internas" },
  { id: "about.why", label: "¿Por qué elegirnos?", group: "Páginas internas" },
  { id: "services.cta", label: "CTA bajo servicios", group: "Páginas internas" },
  { id: "section.heading", label: "Títulos de secciones (todas las páginas)", group: "Todo el sitio" },
  { id: "site.cards", label: "Tarjetas en general", group: "Todo el sitio" },
  { id: "page.hero", label: "Cabecera de páginas internas", group: "Páginas internas" },
  { id: "services.grid", label: "Cuadrícula de servicios", group: "Páginas internas" },
  { id: "gallery.grid", label: "Mosaico de galería", group: "Páginas internas" },
  { id: "contact.form", label: "Formulario de contacto", group: "Páginas internas" },
  { id: "quoter.panel", label: "Panel del cotizador", group: "Páginas internas" },
  { id: "footer", label: "Pie de página", group: "Todo el sitio" },
];

export function findTarget(id: string): AnimTarget | undefined {
  return ANIM_TARGETS.find((t) => t.id === id);
}

/** Secciones ocultables (data-section en el DOM). "Ocultar" = no se renderiza para visitantes. */
export interface HideableSection {
  id: string;
  label: string;
  page: string;
}

export const HIDEABLE_SECTIONS: HideableSection[] = [
  { id: "home.hero", label: "Hero (portada)", page: "Inicio" },
  { id: "home.marquee", label: "Cinta de servicios", page: "Inicio" },
  { id: "home.intro", label: "Bloque de introducción", page: "Inicio" },
  { id: "home.services", label: "Servicios destacados", page: "Inicio" },
  { id: "home.about", label: "Teaser nosotros", page: "Inicio" },
  { id: "home.gallery", label: "Franja de galería", page: "Inicio" },
  { id: "home.faq", label: "Preguntas frecuentes", page: "Inicio" },
  { id: "home.finalCta", label: "Banner CTA final", page: "Inicio" },
  { id: "home.process", label: "Proceso de trabajo", page: "Servicios" },
  { id: "services.cta", label: "CTA bajo servicios", page: "Servicios" },
  { id: "about.values", label: "Valores", page: "Nosotros" },
  { id: "about.why", label: "¿Por qué elegirnos?", page: "Nosotros" },
  { id: "contact.map", label: "Mapa de contacto", page: "Contacto" },
];

export function findSection(id: string): HideableSection | undefined {
  return HIDEABLE_SECTIONS.find((s) => s.id === id);
}

/** Config de animación guardada en SiteSetting("anim.<targetId>"). */
export interface AnimConfig {
  /** id de preset, "none" para desactivar la animación por defecto del elemento, o "ai:<uuid>" para una personalizada */
  preset: string;
  speed: "slow" | "normal" | "fast";
  delay: string; // índice en ANIM_DELAYS: "0".."4"
  loop: boolean;
}

export const DEFAULT_ANIM_CONFIG: AnimConfig = { preset: "none", speed: "normal", delay: "0", loop: false };

export function parseAnimConfig(value: string | undefined): AnimConfig {
  if (!value) return DEFAULT_ANIM_CONFIG;
  try {
    const o = JSON.parse(value) as Partial<AnimConfig>;
    return {
      preset: typeof o.preset === "string" ? o.preset : "none",
      speed: o.speed === "slow" || o.speed === "fast" ? o.speed : "normal",
      delay: typeof o.delay === "string" ? o.delay : "0",
      loop: Boolean(o.loop),
    };
  } catch {
    return DEFAULT_ANIM_CONFIG;
  }
}
