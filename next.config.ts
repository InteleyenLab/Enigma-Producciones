import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Sin "output: standalone": Hostinger usa npm run build + npm run start (next start).
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
};

export default nextConfig;
