import type { MetadataRoute } from "next";

/**
 * Directiva robots.txt oficial de ENIGMA Producciones.
 * Indica a los motores de búsqueda (Googlebot, Bingbot, etc.):
 * 1. Qué rutas rastrear libremente (sitio público).
 * 2. Qué rutas NO rastrear bajo ninguna circunstancia (/interno/*, /api/*, /cotizacion/*).
 * 3. Dónde encontrar el archivo sitemap.xml.
 */
export default function robots(): MetadataRoute.Robots {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.SITE_URL ||
    "https://www.enigmaproducciones.com";

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/interno",
          "/interno/*",
          "/api/*",
          "/cotizacion/*",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
