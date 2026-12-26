import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

// Agent Ready: pages that have a Markdown version served by src/app/md.
// Requests carrying `Accept: text/markdown` are rewritten to the Markdown
// route handler; all other requests fall through to the normal HTML pages.
const agentReadyPaths = [
  "/",
  "/en",
  "/en/guides/akihabara",
  "/en/guides/tokyo",
  "/en/prices",
  "/regions",
  "/regions/:slug",
  "/shops/:id",
];

const nextConfig: NextConfig = {
  async headers() {
    return agentReadyPaths.map((source) => ({
      source,
      headers: [
        {
          key: "Vary",
          value:
            "Accept, rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch",
        },
        { key: "Link", value: '</sitemap.xml>; rel="sitemap"' },
      ],
    }));
  },
  async rewrites() {
    return {
      beforeFiles: agentReadyPaths.map((source) => ({
        source,
        has: [
          {
            type: "header" as const,
            key: "accept",
            value: ".*text/markdown.*",
          },
        ],
        destination: source === "/" ? "/md" : `/md${source}`,
      })),
    };
  },
  reactStrictMode: true,
  compress: true,
  turbopack: {
    root: projectRoot,
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
      { protocol: 'https', hostname: 'googleusercontent.com' },
      { protocol: 'https', hostname: '**.googleusercontent.com' },
      { protocol: 'https', hostname: 'play-lh.googleusercontent.com' },
      // CardList cross-promo artwork (sibling site, fedlic.tokyo).
      { protocol: 'https', hostname: 'fedlic.tokyo' },
    ],
  },
};

export default nextConfig;
