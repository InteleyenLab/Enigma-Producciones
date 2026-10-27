import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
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
        source: "/images/:path*",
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
    ];
  },
  async redirects() {
    return [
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
