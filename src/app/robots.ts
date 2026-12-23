import type { MetadataRoute } from 'next';

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://cardmapjp.vercel.app';

// AI crawlers and agents are welcome: CardMapJP is an open directory and
// we want AI assistants to find and cite it. The public read-only API
// (/api/public/*) and the MCP server (/api/mcp) are explicitly allowed;
// all other /api/ routes stay disallowed.
const AI_CRAWLERS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-User',
  'Claude-SearchBot',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
  'Meta-ExternalAgent',
  'Amazonbot',
  'Bytespider',
  'cohere-ai',
];

const PUBLIC_API_ALLOW = ['/', '/api/public/', '/api/mcp'];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: PUBLIC_API_ALLOW,
        disallow: '/api/',
      },
      {
        userAgent: AI_CRAWLERS,
        allow: PUBLIC_API_ALLOW,
        disallow: '/api/',
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
