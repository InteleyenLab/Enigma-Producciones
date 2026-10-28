import type { MetadataRoute } from "next";
import { SERVICES } from "@/lib/services-data";

/**
 * Sitemap oficial de ENIGMA Producciones.
 * Cumple con el estándar Sitemaps XML v0.9 exigido por Google Search Console.
 * Lista exclusivamente rutas públicas optimizadas para indexación y excluye
 * el sistema interno (/interno/*), cotizaciones privadas tokenizadas (/cotizacion/*) y APIs.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.SITE_URL ||
    "https://enigmaproducciones.com";

  const currentDate = new Date();

  const serviceUrls: MetadataRoute.Sitemap = SERVICES.map((s) => ({
    url: `${baseUrl}/servicios/${s.slug}`,
    lastModified: currentDate,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  return [
    // 1. Página principal / Portafolio 2026
    {
      url: `${baseUrl}`,
      lastModified: currentDate,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    // 2. Catálogo de Servicios Técnicos de Producción
    {
      url: `${baseUrl}/servicios`,
      lastModified: currentDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    // Subpáginas de servicios dinámicos
    ...serviceUrls,
    // 3. Galería de Eventos Reales en Cartagena
    {
      url: `${baseUrl}/galeria`,
      lastModified: currentDate,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    // 4. Cotizador Interactivo Público
    {
      url: `${baseUrl}/cotizador`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    // 5. Perfil de Empresa / Nosotros
    {
      url: `${baseUrl}/nosotros`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    // 6. Contacto Directo & Canales de WhatsApp
    {
      url: `${baseUrl}/contacto`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    // 7. Páginas Legales & Confianza Institucional
    {
      url: `${baseUrl}/privacidad`,
      lastModified: currentDate,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terminos`,
      lastModified: currentDate,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/aviso-legal`,
      lastModified: currentDate,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/cookies`,
      lastModified: currentDate,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
