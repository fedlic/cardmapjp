import { createHash } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';

interface RateLimitOptions {
  namespace: string;
  limit: number;
  windowSeconds: number;
}

function getClientAddress(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0]?.trim() || 'unknown';
  return request.headers.get('x-real-ip')?.trim() || 'unknown';
}

export function createRateLimitKey(
  request: NextRequest,
  namespace: string
): string {
  return createHash('sha256')
    .update(`${namespace}:${getClientAddress(request)}`)
    .digest('hex');
}

export async function requireRateLimit(
  request: NextRequest,
  options: RateLimitOptions
): Promise<NextResponse | null> {
  const supabase = createServerClient();
  const { data, error } = await supabase.rpc('consume_api_rate_limit', {
    p_key_hash: createRateLimitKey(request, options.namespace),
    p_window_seconds: options.windowSeconds,
    p_limit: options.limit,
  });

  if (error) {
    console.error('Rate-limit check failed:', error.message);
    return NextResponse.json(
      { error: 'Service temporarily unavailable' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: 'Too many requests' },
      {
        status: 429,
        headers: {
          'Cache-Control': 'no-store',
          'Retry-After': String(options.windowSeconds),
        },
      }
    );
  }

  return null;
}
