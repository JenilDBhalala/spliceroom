import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // A static site: `next build` writes plain files to out/, served by Cloudflare.
  // Redirects and headers live in public/_redirects and public/_headers instead.
  output: "export",
  experimental: {
    agentUpgrade: "security",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
