import type { NextConfig } from "next";

// The browser always calls /api/v1 on this same origin and Next.js forwards those calls to the backend,
// so the browser needs no CORS setup. BACKEND_URL is the backend address without /api/v1 (see .env.example).
const backend = process.env.BACKEND_URL || "http://localhost:5000";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"] },
    },
  },
  async rewrites() {
    return [{ source: "/api/v1/:path*", destination: `${backend}/api/v1/:path*` }];
  },
};

export default nextConfig;
