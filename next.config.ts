import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-XSS-Protection", value: "1; mode=block" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "Link",
    value:
      '</llms.txt>; rel="llms-txt"; type="text/plain", </llms.txt>; rel="alternate"; type="text/markdown"; title="LLM Context", </.well-known/mcp/server-card.json>; rel="service-desc"; type="application/json"',
  },
];

const nextConfig: NextConfig = {
  compress: true,
  poweredByHeader: false,
  reactStrictMode: false,
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 31536000,
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/llms.txt",
        headers: [{ key: "Content-Type", value: "text/plain; charset=utf-8" }],
      },
      {
        source: "/robots.txt",
        headers: [{ key: "Content-Type", value: "text/plain; charset=utf-8" }],
      },
      {
        source: "/.well-known/mcp/server-card.json",
        headers: [
          { key: "Content-Type", value: "application/json; charset=utf-8" },
          { key: "Access-Control-Allow-Origin", value: "*" },
        ],
      },
      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/logo/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/assets/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/:file(favicon.*|apple-touch-icon.*|site\\.webmanifest|android-chrome.*)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // Redirección canónica de www a dominio raíz (301 permanente)
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "www.enigmaproducciones.com",
          },
        ],
        destination: "https://enigmaproducciones.com/:path*",
        permanent: true,
      },
      {
        source: "/interno/panel",
        destination: "/interno/dashboard",
        permanent: true,
      },
      {
        source: "/interno/panel/nueva",
        destination: "/interno/cotizaciones/nueva",
        permanent: true,
      },
      {
        source: "/interno/panel/inventario",
        destination: "/interno/inventario",
        permanent: true,
      },
      {
        source: "/interno/panel/crm",
        destination: "/interno/crm",
        permanent: true,
      },
      {
        source: "/interno/panel/config",
        destination: "/interno/configuracion",
        permanent: true,
      },
      {
        source: "/interno/panel/notificaciones",
        destination: "/interno/notificaciones",
        permanent: true,
      },
      {
        source: "/interno/panel/:id/pdf",
        destination: "/interno/cotizaciones/:id/pdf",
        permanent: true,
      },
      {
        source: "/interno/panel/:id/download",
        destination: "/interno/cotizaciones/:id/download",
        permanent: true,
      },
      {
        source: "/interno/panel/:id",
        destination: "/interno/cotizaciones/:id",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
