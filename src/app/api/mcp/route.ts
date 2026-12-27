import { NextResponse } from 'next/server';
import {
  getPublicRegions,
  getPublicShopDetail,
  searchPublicShops,
  type PublicShop,
} from '@/lib/public-data';
import { getUpcomingReleases, RELEASES } from '@/lib/releases';
import { getRegionConfig } from '@/lib/regions';
import { buildAiAccessLogEntry } from '@/lib/ai-access';
import { scheduleAiAccessLog } from '@/lib/ai-access-server';

/**
 * CardMapJP MCP server — read-only access to the public shop database
 * for AI agents (Model Context Protocol, Streamable HTTP transport).
 *
 * Stateless JSON-RPC implementation: POST JSON-RPC messages to this
 * endpoint. Supports initialize / ping / tools/list / tools/call.
 * No authentication — it only serves data already published on the
 * public shop pages, via the same data layer as /api/public/*.
 */

const SUPPORTED_PROTOCOL_VERSIONS = ['2025-06-18', '2025-03-26', '2024-11-05'];
const DEFAULT_PROTOCOL_VERSION = '2025-03-26';

const SERVER_INFO = { name: 'cardmapjp', version: '1.0.0' };

const INSTRUCTIONS =
  'CardMapJP is a database of 500+ trading card shops (Pokémon, ONE PIECE and other TCG) across Japan. ' +
  'Use search_shops to find shops by keyword, area or features (English-speaking staff, vintage cards, PSA graded, booster boxes). ' +
  'Use list_regions for the area list with shop counts, get_shop for one shop\'s full details, and release_schedule for upcoming Japanese TCG releases.';

interface ToolDef {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  run: (args: Record<string, unknown>) => Promise<unknown>;
}

function shopSummary(shop: PublicShop) {
  return {
    id: shop.id,
    name_en: shop.name_en,
    name_jp: shop.name_jp,
    region: shop.region_name,
    region_slug: shop.region,
    address_en: shop.address_en,
    google_rating: shop.google_rating,
    google_review_count: shop.google_review_count,
    english_staff: shop.english_staff,
    beginner_friendly: shop.beginner_friendly,
    sells: shop.sells,
    url: shop.url,
  };
}

function asBool(v: unknown): boolean | undefined {
  return typeof v === 'boolean' ? v : undefined;
}

function asNum(v: unknown): number | undefined {
  return typeof v === 'number' && Number.isFinite(v) ? v : undefined;
}

function asStr(v: unknown): string | undefined {
  return typeof v === 'string' && v.length > 0 ? v : undefined;
}

const TOOLS: ToolDef[] = [
  {
    name: 'search_shops',
    description:
      'Search trading card shops in Japan by keyword, area slug and/or features. Returns matching shops with ratings, English-staff info and what they sell.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Keyword matched against shop names and addresses (English or Japanese).' },
        region: { type: 'string', description: 'Area slug, e.g. "akihabara", "nipponbashi", "ikebukuro". Use list_regions for all slugs.' },
        english_staff: { type: 'boolean', description: 'Only shops with English-speaking staff.' },
        beginner_friendly: { type: 'boolean' },
        sells_vintage: { type: 'boolean', description: 'Only shops that sell vintage cards (incl. old-back / 旧裏 Pokémon cards).' },
        sells_psa_graded: { type: 'boolean', description: 'Only shops that sell PSA graded cards.' },
        sells_booster_box: { type: 'boolean', description: 'Only shops that sell sealed booster boxes.' },
        sells_singles: { type: 'boolean', description: 'Only shops that sell single cards.' },
        sells_english_cards: { type: 'boolean', description: 'Only shops that sell English-language cards.' },
        min_rating: { type: 'number', description: 'Minimum Google rating (0-5).' },
        limit: { type: 'number', description: 'Max results (default 20, max 200).' },
        offset: { type: 'number', description: 'Pagination offset.' },
      },
    },
    run: async (args) => {
      const { total, shops } = await searchPublicShops({
        query: asStr(args.query),
        region: asStr(args.region),
        english_staff: asBool(args.english_staff),
        beginner_friendly: asBool(args.beginner_friendly),
        sells_vintage: asBool(args.sells_vintage),
        sells_psa_graded: asBool(args.sells_psa_graded),
        sells_booster_box: asBool(args.sells_booster_box),
        sells_singles: asBool(args.sells_singles),
        sells_english_cards: asBool(args.sells_english_cards),
        min_rating: asNum(args.min_rating),
        limit: asNum(args.limit) ?? 20,
        offset: asNum(args.offset),
      });
      return { total, count: shops.length, shops: shops.map(shopSummary) };
    },
  },
  {
    name: 'get_shop',
    description:
      'Get full public details for one shop: address, coordinates, opening hours, what it sells, English-staff info, payment methods, summary and visitor tips.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Shop id (from search_shops / list_shops_by_region results).' },
      },
      required: ['id'],
    },
    run: async (args) => {
      const id = asStr(args.id);
      if (!id) throw new Error('Missing required argument: id');
      const shop = await getPublicShopDetail(id);
      if (!shop) throw new Error(`Shop not found: ${id}`);
      return shop;
    },
  },
  {
    name: 'list_regions',
    description:
      'List all areas (regions) covered by CardMapJP with live shop counts and English-staff shop counts, e.g. Akihabara, Nipponbashi (Osaka), Ikebukuro.',
    inputSchema: { type: 'object', properties: {} },
    run: async () => {
      const regions = await getPublicRegions();
      return { total: regions.length, regions };
    },
  },
  {
    name: 'list_shops_by_region',
    description: 'List shops in one area (region slug), e.g. all card shops in Akihabara.',
    inputSchema: {
      type: 'object',
      properties: {
        region: { type: 'string', description: 'Area slug, e.g. "akihabara". Use list_regions for all slugs.' },
        limit: { type: 'number', description: 'Max results (default 50, max 200).' },
      },
      required: ['region'],
    },
    run: async (args) => {
      const slug = asStr(args.region);
      if (!slug) throw new Error('Missing required argument: region');
      if (!getRegionConfig(slug)) throw new Error(`Unknown region slug: ${slug}`);
      const { total, shops } = await searchPublicShops({
        region: slug,
        limit: asNum(args.limit) ?? 50,
      });
      return { region: slug, total, count: shops.length, shops: shops.map(shopSummary) };
    },
  },
  {
    name: 'english_friendly_shops',
    description:
      'List shops with English-speaking staff — the most useful list for visitors who do not speak Japanese. Optionally filter by area slug.',
    inputSchema: {
      type: 'object',
      properties: {
        region: { type: 'string', description: 'Optional area slug to filter by.' },
        limit: { type: 'number', description: 'Max results (default 50, max 200).' },
      },
    },
    run: async (args) => {
      const { total, shops } = await searchPublicShops({
        english_staff: true,
        region: asStr(args.region),
        limit: asNum(args.limit) ?? 50,
      });
      return { total, count: shops.length, shops: shops.map(shopSummary) };
    },
  },
  {
    name: 'release_schedule',
    description:
      'Upcoming Japanese Pokémon / ONE PIECE card release schedule (same data as the CardMapJP home page, mirrored from TCGMAP). Pass all=true to include past releases.',
    inputSchema: {
      type: 'object',
      properties: {
        all: { type: 'boolean', description: 'Include past releases too (default false = upcoming only).' },
      },
    },
    run: async (args) => {
      const releases = args.all === true ? RELEASES : getUpcomingReleases();
      return { total: releases.length, releases };
    },
  },
];

// --- Minimal JSON-RPC 2.0 over Streamable HTTP (stateless) ---

interface JsonRpcRequest {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: Record<string, unknown>;
}

function rpcResult(id: string | number | null, result: unknown) {
  return { jsonrpc: '2.0', id, result };
}

function rpcError(id: string | number | null, code: number, message: string) {
  return { jsonrpc: '2.0', id, error: { code, message } };
}

async function handleMessage(msg: JsonRpcRequest): Promise<unknown | null> {
  const id = msg.id ?? null;
  const method = msg.method ?? '';

  // Notifications get no response body.
  if (method.startsWith('notifications/')) return null;

  switch (method) {
    case 'initialize': {
      const requested = (msg.params?.protocolVersion as string) ?? '';
      const protocolVersion = SUPPORTED_PROTOCOL_VERSIONS.includes(requested)
        ? requested
        : DEFAULT_PROTOCOL_VERSION;
      return rpcResult(id, {
        protocolVersion,
        capabilities: { tools: {} },
        serverInfo: SERVER_INFO,
        instructions: INSTRUCTIONS,
      });
    }
    case 'ping':
      return rpcResult(id, {});
    case 'tools/list':
      return rpcResult(id, {
        tools: TOOLS.map((t) => ({
          name: t.name,
          description: t.description,
          inputSchema: t.inputSchema,
        })),
      });
    case 'tools/call': {
      const name = msg.params?.name as string | undefined;
      const args = (msg.params?.arguments as Record<string, unknown>) ?? {};
      const tool = TOOLS.find((t) => t.name === name);
      if (!tool) return rpcError(id, -32602, `Unknown tool: ${name ?? ''}`);
      try {
        const data = await tool.run(args);
        return rpcResult(id, {
          content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
          structuredContent: data,
          isError: false,
        });
      } catch (error) {
        return rpcResult(id, {
          content: [
            {
              type: 'text',
              text: error instanceof Error ? error.message : 'Tool call failed',
            },
          ],
          isError: true,
        });
      }
    }
    default:
      return rpcError(id, -32601, `Method not found: ${method}`);
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(rpcError(null, -32700, 'Parse error'), { status: 400 });
  }

  const messages = (Array.isArray(body) ? body : [body]) as JsonRpcRequest[];
  const responses: unknown[] = [];
  for (const msg of messages) {
    // Server-side AI access log: MCP clients are AI agents that never
    // run GA's JavaScript, so this table is the only record of them.
    // Fire-and-forget via after(); failures never affect the response.
    if (msg.method === 'tools/call') {
      const toolName = (msg.params?.name as string | undefined) ?? null;
      const toolArgs = (msg.params?.arguments as Record<string, unknown> | undefined) ?? {};
      scheduleAiAccessLog(
        buildAiAccessLogEntry({
          userAgent: request.headers.get('user-agent'),
          toolName,
          query: toolName === 'search_shops' && typeof toolArgs.query === 'string' ? toolArgs.query : null,
          path: '/api/mcp',
        }),
      );
    }
    const res = await handleMessage(msg);
    if (res !== null) responses.push(res);
  }

  // Notification-only payloads: 202 with no body (per Streamable HTTP spec).
  if (responses.length === 0) {
    return new NextResponse(null, { status: 202 });
  }
  const payload = Array.isArray(body) ? responses : responses[0];
  return NextResponse.json(payload, {
    headers: { 'Cache-Control': 'no-store' },
  });
}

// Stateless server: no server-initiated SSE stream and no sessions.
export async function GET() {
  return NextResponse.json(rpcError(null, -32000, 'Method Not Allowed: this MCP server is stateless; POST JSON-RPC messages.'), {
    status: 405,
    headers: { Allow: 'POST' },
  });
}

export async function DELETE() {
  return NextResponse.json(rpcError(null, -32000, 'Method Not Allowed: this MCP server is stateless and has no sessions.'), {
    status: 405,
    headers: { Allow: 'POST' },
  });
}
