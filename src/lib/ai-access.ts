// Server-side classification + logging of AI / bot access.
//
// AI crawlers and agents (GPTBot, ClaudeBot, ChatGPT-User, MCP clients…)
// do not execute JavaScript, so GA4 / Vercel Analytics never see them.
// The only place they are visible is server-side: API / MCP route
// handlers. This module classifies a User-Agent and writes one row to
// `public.ai_access_log` (migration 010, service-role only) on a
// fire-and-forget basis — a logging failure must never break the
// request that triggered it.

export type AiSource =
  | 'chatgpt'
  | 'claude'
  | 'perplexity'
  | 'google_ai'
  | 'meta'
  | 'other_bot'
  | 'browser';

export type ClientClass = AiSource;

// Order matters: specific AI signatures are checked before the generic
// bot fallback. Matching is case-insensitive substring matching, which
// is how these crawlers identify themselves in practice.
const AI_SIGNATURES: { source: Exclude<AiSource, 'other_bot' | 'browser'>; needles: string[] }[] = [
  {
    source: 'chatgpt',
    needles: ['gptbot', 'oai-searchbot', 'chatgpt-user', 'chatgpt'],
  },
  {
    source: 'claude',
    needles: ['claudebot', 'claude-user', 'claude-searchbot', 'anthropic'],
  },
  {
    source: 'perplexity',
    needles: ['perplexitybot', 'perplexity-user', 'perplexity'],
  },
  {
    source: 'google_ai',
    needles: ['google-extended', 'gemini', 'googleother', 'apis-google'],
  },
  {
    source: 'meta',
    needles: ['meta-externalagent', 'meta-externalfetcher', 'facebookbot'],
  },
];

const GENERIC_BOT_NEEDLES = [
  'bot',
  'crawler',
  'spider',
  'crawling',
  'gpt',
  'llm',
  'bytespider',
  'ccbot',
  'cohere-ai',
  'mistral',
  'deepseek',
  'bingbot',
  'duckduckbot',
  'yandex',
  'baiduspider',
  'applebot',
  'amazonbot',
  'diffbot',
  'semrush',
  'ahrefs',
  'mj12bot',
  'curl/',
  'wget/',
  'python-requests',
  'python-httpx',
  'node-fetch',
  'axios/',
  'go-http-client',
  'okhttp',
  'headless',
];

/** Classify a User-Agent string into an AI source / client class. */
export function classifyUserAgent(userAgent: string | null | undefined): AiSource {
  if (!userAgent) return 'browser';
  const ua = userAgent.toLowerCase();
  for (const { source, needles } of AI_SIGNATURES) {
    if (needles.some((n) => ua.includes(n))) return source;
  }
  if (GENERIC_BOT_NEEDLES.some((n) => ua.includes(n))) return 'other_bot';
  return 'browser';
}

/** True for anything that is not a plain browser (AI or generic bot). */
export function isBotClass(clientClass: AiSource): boolean {
  return clientClass !== 'browser';
}

export interface AiAccessLogEntry {
  source: string;
  tool_name?: string | null;
  query?: string | null;
  path?: string | null;
  user_agent?: string | null;
  client_class: AiSource;
}

export function buildAiAccessLogEntry(input: {
  userAgent: string | null | undefined;
  source?: string;
  toolName?: string | null;
  query?: string | null;
  path?: string | null;
}): AiAccessLogEntry {
  const clientClass = classifyUserAgent(input.userAgent);
  return {
    source: input.source ?? clientClass,
    tool_name: input.toolName ?? null,
    query: input.query ? input.query.slice(0, 500) : null,
    path: input.path ?? null,
    user_agent: input.userAgent ? input.userAgent.slice(0, 1000) : null,
    client_class: clientClass,
  };
}

/**
 * Fire-and-forget write to ai_access_log via the service-role client.
 * Never throws and never returns a promise the caller must await for
 * correctness; callers should hand it to Next's `after()` when
 * available so the row survives on serverless runtimes.
 *
 * The Supabase client is injected in tests; in production it is loaded
 * lazily so importing this module stays cheap and side-effect free.
 */
export async function logAiAccess(
  entry: AiAccessLogEntry,
  client?: { from: (table: string) => { insert: (row: AiAccessLogEntry) => PromiseLike<unknown> } },
): Promise<void> {
  try {
    let supabase = client;
    if (!supabase) {
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
        return;
      }
      const { createServerClient } = await import('@/lib/supabase/server');
      supabase = createServerClient() as unknown as typeof supabase;
    }
    if (!supabase) return;
    await supabase.from('ai_access_log').insert(entry);
  } catch {
    // Logging must never break the request path.
  }
}
