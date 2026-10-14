import type { NextConfig } from "next";

// Cabeceras de seguridad (análisis de riesgo 14 oct 2026):
// - nosniff, Referrer-Policy y Permissions-Policy reducen superficie de ataque.
// - NOTA CSP: la cabecera Content-Security-Policy frame-ancestors se QUITÓ porque
//   bloqueaba el iframe de vista previa del sandbox ("refused to connect").
//   VOLVER A AÑADIRLA EN PRODUCCIÓN con el dominio real, p. ej.:
//   { key: "Content-Security-Policy", value: "frame-ancestors 'self' https://tudominio.com;" }
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  output: "standalone",
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  allowedDevOrigins: [
    "ais-dev-mf6c6en437sd6fzebeigyk-670216797276.us-west2.run.app",
    "ais-pre-mf6c6en437sd6fzebeigyk-670216797276.us-west2.run.app",
    "*.run.app",
    "localhost:3000",
    "127.0.0.1:3000",
  ],
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
