import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // For GitHub Pages deployment: uncomment the two lines below
  // output: "export",
  // basePath: "/physics-research-engine",
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
};

export default nextConfig;
