import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    agentUpgrade: "security",
  },
  // Links from before the editor moved to /create (shared, bookmarked, or old tool page buttons). The query carries over.
  async redirects() {
    return [
      { source: "/", has: [{ type: "query", key: "t" }], destination: "/create", permanent: false },
      { source: "/", has: [{ type: "query", key: "size" }], destination: "/create", permanent: false },
      // The news page became the announcement page.
      { source: "/movie-news-post-maker", destination: "/announcement-post-maker", permanent: true },
    ];
  },
  // The service worker must always be re-checked so app updates reach installed users.
  async headers() {
    return [{ source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }] }];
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
