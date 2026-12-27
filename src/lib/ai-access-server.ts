// Server-only scheduling for ai_access_log writes.
//
// Uses Next's after() so the insert runs after the response is sent
// (and actually completes on serverless runtimes). Falls back to a
// plain fire-and-forget call when after() is unavailable (e.g. tests).
// Either way a logging failure never affects the response.

import { after } from 'next/server';
import {
  buildAiAccessLogEntry,
  classifyUserAgent,
  logAiAccess,
  type AiAccessLogEntry,
} from '@/lib/ai-access';

/**
 * For /api/public/* routes: log only non-browser clients. Those routes
 * are cached and also reachable from browsers, so logging every hit
 * would drown the AI signal (and write a row per human page-adjacent
 * fetch) for no benefit.
 */
export function schedulePublicAiAccessLog(
  request: Request,
  path: string,
  query?: string | null,
): void {
  const userAgent = request.headers.get('user-agent');
  if (classifyUserAgent(userAgent) === 'browser') return;
  scheduleAiAccessLog(buildAiAccessLogEntry({ userAgent, path, query: query ?? null }));
}

export function scheduleAiAccessLog(entry: AiAccessLogEntry): void {
  try {
    after(async () => {
      await logAiAccess(entry);
    });
  } catch {
    void logAiAccess(entry);
  }
}
