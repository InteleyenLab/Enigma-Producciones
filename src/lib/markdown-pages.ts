import { SERVICES, getService } from "@/lib/services-data";
import { dict } from "@/lib/i18n";
import { SITE, waLink } from "@/lib/site-config";

const BASE_URL = "https://enigmaproducciones.com";

function footerLinksSection(): string {
  return [
    "## Navegación y Enlaces Oficiales",
    "",
    `- [Inicio](${BASE_URL}/)`,
    `- [Servicios](${BASE_URL}/servicios)`,
    `- [Galería](${BASE_URL}/galeria)`,
    `- [Quiénes Somos / Nosotros](${BASE_URL}/nosotros)`,
    `- [About Us](${BASE_URL}/about)`,
    `- [Cotizador](${BASE_URL}/cotizador)`,
    `- [Contacto](${BASE_URL}/contacto)`,
    `- [Términos y Condiciones](${BASE_URL}/terminos)`,
    `- [Política de Privacidad](${BASE_URL}/privacidad)`,
    `- [Aviso Legal](${BASE_URL}/aviso-legal)`,
    `- [Política de Cookies](${BASE_URL}/cookies)`,
    `- [Contexto para LLMs (llms.txt)](${BASE_URL}/llms.txt)`,
    `- [MCP Server Card](${BASE_URL}/.well-known/mcp/server-card.json)`,
  ].join("\n");
}

function renderHomeMarkdown(): string {
  const servicesList = SERVICES.map(
    (s) => `- [**${s.name.es}**](${BASE_URL}/servicios/${s.slug}): ${s.short.es}`
  ).join("\n");

  const faqList = dict.es.faq.items
    .map((item) => `### ${item.q}\n\n${item.a}`)
    .join("\n\n");

  return [
    `# ${SITE.name} — Producción Técnica de Eventos en ${SITE.city}`,
    "",
    `> ${dict.es.hero.subtitle}`,
    "",
    `- **Ubicación**: ${SITE.city}, ${SITE.country}`,
    `- **Teléfonos / WhatsApp**: ${SITE.phone} · ${SITE.phoneSecondary}`,
    `- **Email**: ${SITE.email}`,
    `- **Instagram**: ${SITE.instagramUrl}`,
    `- **WhatsApp directo**: ${waLink("¡Hola ENIGMA! Quiero cotizar un evento.")}`,
    "",
    `## ${dict.es.home.introTitle}`,
    "",
    dict.es.home.introText1,
    "",
    dict.es.home.introText2,
    "",
    "## Líneas de Servicio Técnico",
    "",
    servicesList,
    "",
    `## ${dict.es.home.faqTitle}`,
    "",
    faqList,
    "",
    footerLinksSection(),
    "",
  ].join("\n");
}

function renderServicesIndexMarkdown(): string {
  const blocks = SERVICES.map(
    (s) =>
      `### [${s.name.es}](${BASE_URL}/servicios/${s.slug})\n\n${s.short.es}\n\n**Incluye:**\n${s.features
        .map((f) => `- ${f.es}`)
        .join("\n")}`
  ).join("\n\n");

  const steps = dict.es.services.steps
    .map((st, idx) => `${idx + 1}. **${st.title}**: ${st.desc}`)
    .join("\n");

  return [
    `# ${dict.es.services.title} — ${SITE.name}`,
    "",
    `> ${dict.es.services.subtitle}`,
    "",
    "## Catálogo de Servicios",
    "",
    blocks,
    "",
    `## ${dict.es.services.processTitle}`,
    "",
    steps,
    "",
    footerLinksSection(),
    "",
  ].join("\n");
}

function renderServiceDetailMarkdown(slug: string): string | null {
  const service = getService(slug);
  if (!service) return null;

  const features = service.features.map((f) => `- ${f.es}`).join("\n");
  const equipment = service.equipment
    .map(
      (eq) =>
        `### ${eq.name.es}\n\n${eq.desc.es}\n\n${eq.specs.es
          .map((sp) => `- ${sp}`)
          .join("\n")}`
    )
    .join("\n\n");

  const faqs = service.faqs
    .map((f) => `### ${f.q.es}\n\n${f.a.es}`)
    .join("\n\n");

  return [
    `# ${service.name.es} — ${SITE.name}`,
    "",
    `> ${service.tagline.es}`,
    "",
    ...service.long.map((p) => `${p.es}\n`),
    `## ${dict.es.serviceDetail.featuresTitle}`,
    "",
    features,
    "",
    `## ${dict.es.serviceDetail.equipmentTitle}`,
    "",
    equipment,
    "",
    `## ${dict.es.serviceDetail.faqTitle}`,
    "",
    faqs,
    "",
    footerLinksSection(),
    "",
  ].join("\n");
}

function renderAboutMarkdown(): string {
  const values = dict.es.about.values
    .map((v) => `- **${v.title}**: ${v.desc}`)
    .join("\n");

  const why = dict.es.about.why
    .map((w) => `- **${w.title}**: ${w.desc}`)
    .join("\n");

  return [
    `# ${dict.es.about.title}`,
    "",
    `> ${dict.es.about.lead}`,
    "",
    `## ${dict.es.about.storyTitle}`,
    "",
    ...dict.es.about.story.map((p) => `${p}\n`),
    `## ${dict.es.about.mission.title}`,
    "",
    dict.es.about.mission.text,
    "",
    `## ${dict.es.about.vision.title}`,
    "",
    dict.es.about.vision.text,
    "",
    `## ${dict.es.about.valuesTitle}`,
    "",
    values,
    "",
    `## ${dict.es.about.whyTitle}`,
    "",
    why,
    "",
    footerLinksSection(),
    "",
  ].join("\n");
}

function renderGalleryMarkdown(): string {
  return [
    `# ${dict.es.gallery.title} — ${SITE.name}`,
    "",
    `> ${dict.es.gallery.subtitle}`,
    "",
    "## Categorías del Portafolio",
    "",
    `- **${dict.es.gallery.bodas}**`,
    `- **${dict.es.gallery.quinceaneras}**`,
    `- **${dict.es.gallery.grados}**`,
    `- **${dict.es.gallery.corporativos}**`,
    "",
    `Visita la galería visual en [${BASE_URL}/galeria](${BASE_URL}/galeria).`,
    "",
    footerLinksSection(),
    "",
  ].join("\n");
}

function renderQuoterMarkdown(): string {
  return [
    `# ${dict.es.quoter.title} — ${SITE.name}`,
    "",
    `> ${dict.es.quoter.subtitle}`,
    "",
    "## Pasos del Cotizador en Línea",
    "",
    dict.es.quoter.steps.map((s, i) => `${i + 1}. **${s}**`).join("\n"),
    "",
    "## Tipos de Eventos Atendidos",
    "",
    Object.values(dict.es.quoter.types)
      .map((label) => `- ${label}`)
      .join("\n"),
    "",
    `Cotiza interactivamente en [${BASE_URL}/cotizador](${BASE_URL}/cotizador) o escribe por WhatsApp: ${waLink(
      "¡Hola ENIGMA! Quiero cotizar un evento."
    )}`,
    "",
    footerLinksSection(),
    "",
  ].join("\n");
}

function renderContactMarkdown(): string {
  return [
    `# ${dict.es.contact.title} — ${SITE.name}`,
    "",
    `> ${dict.es.contact.subtitle}`,
    "",
    "## Canales Directos",
    "",
    `- **Teléfonos / WhatsApp**: ${SITE.phone} · ${SITE.phoneSecondary}`,
    `- **Enlace WhatsApp**: ${waLink("¡Hola ENIGMA! Quiero cotizar un evento.")}`,
    `- **Correo electrónico**: ${SITE.email}`,
    `- **Instagram**: ${SITE.instagramUrl}`,
    `- **Cobertura**: ${dict.es.contact.location}`,
    `- **Horarios**: ${dict.es.contact.hours}`,
    "",
    `## ${dict.es.contact.mapTitle}`,
    "",
    dict.es.contact.mapText,
    "",
    footerLinksSection(),
    "",
  ].join("\n");
}

/**
 * Genera la representación Markdown de las rutas públicas para agentes IA
 * que solicitan `Accept: text/markdown`.
 */
export function getMarkdownForPath(pathname: string): string {
  const normalized = pathname !== "/" ? pathname.replace(/\/+$/, "") : "/";

  if (normalized === "/") {
    return renderHomeMarkdown();
  }
  if (normalized === "/servicios") {
    return renderServicesIndexMarkdown();
  }
  if (normalized.startsWith("/servicios/")) {
    const slug = normalized.slice("/servicios/".length);
    return renderServiceDetailMarkdown(slug) ?? renderServicesIndexMarkdown();
  }
  if (normalized === "/nosotros" || normalized === "/about") {
    return renderAboutMarkdown();
  }
  if (normalized === "/galeria") {
    return renderGalleryMarkdown();
  }
  if (normalized === "/cotizador") {
    return renderQuoterMarkdown();
  }
  if (normalized === "/contacto") {
    return renderContactMarkdown();
  }

  return renderHomeMarkdown();
}
