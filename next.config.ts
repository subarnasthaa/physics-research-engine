import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // For GitHub Pages: set STATIC_EXPORT=true when building
  // e.g., STATIC_EXPORT=true npm run build
  ...(process.env.STATIC_EXPORT === "true" && {
    output: "export" as const,
    // Change 'physics-research-engine' to your actual GitHub repo name
    // For root domain deploy (username.github.io), set to ''
    basePath: process.env.BASE_PATH || "/physics-research-engine",
    images: {
      unoptimized: true,
    },
  }),

  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,

  // Allow cross-origin requests from the preview panel
  allowedDevOrigins: ["*"],
};

export default nextConfig;
