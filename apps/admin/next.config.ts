import type { NextConfig } from "next";

// Share the repo-root .env with docker-compose and the Go API; values already in the environment (e.g. Doppler) win.
try {
  process.loadEnvFile("../../.env");
} catch {}

const nextConfig: NextConfig = {
  transpilePackages: ["@deeds/ui", "@deeds/auth"],
  experimental: {
    optimizePackageImports: ["@phosphor-icons/react"],
  },
  async rewrites() {
    // Same-origin proxy so the session cookie reaches the Go API without CORS.
    return [{ source: "/api/v1/:path*", destination: `${process.env.API_URL ?? "http://localhost:8080"}/v1/:path*` }];
  },
};

export default nextConfig;
