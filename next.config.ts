import type { NextConfig } from "next";

// Cabeceras de seguridad (análisis de riesgo 14 oct 2026):
// - frame-ancestors 'self' + dominio de preview de la plataforma: anti-clickjacking
//   (no usamos X-Frame-Options: DENY rompería el iframe de vista previa del chat).
// - nosniff, Referrer-Policy y Permissions-Policy reducen superficie de ataque.
const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'self' https://*.space-z.ai;",
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  // Sin "output: standalone": Hostinger usa npm run build + npm run start (next start).
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
