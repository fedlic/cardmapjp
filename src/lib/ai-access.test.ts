import { describe, expect, it, vi } from 'vitest';
import { buildAiAccessLogEntry, classifyUserAgent, isBotClass, logAiAccess } from './ai-access';

describe('classifyUserAgent', () => {
  it('classifies ChatGPT / OpenAI agents', () => {
    expect(classifyUserAgent('Mozilla/5.0 (compatible; GPTBot/1.2; +https://openai.com/gptbot)')).toBe('chatgpt');
    expect(classifyUserAgent('OAI-SearchBot/1.0')).toBe('chatgpt');
    expect(classifyUserAgent('Mozilla/5.0 ChatGPT-User/1.0')).toBe('chatgpt');
  });

  it('classifies Claude / Anthropic agents', () => {
    expect(classifyUserAgent('ClaudeBot/1.0')).toBe('claude');
    expect(classifyUserAgent('Claude-User/1.0')).toBe('claude');
    expect(classifyUserAgent('Claude-SearchBot/1.0')).toBe('claude');
    expect(classifyUserAgent('anthropic-ai/1.0')).toBe('claude');
  });

  it('classifies Perplexity, Google AI and Meta agents', () => {
    expect(classifyUserAgent('PerplexityBot/1.0')).toBe('perplexity');
    expect(classifyUserAgent('Perplexity-User/1.0')).toBe('perplexity');
    expect(classifyUserAgent('Mozilla/5.0 Google-Extended')).toBe('google_ai');
    expect(classifyUserAgent('Gemini/1.0')).toBe('google_ai');
    expect(classifyUserAgent('Meta-ExternalAgent/1.1')).toBe('meta');
  });

  it('classifies other bots and crawlers as other_bot', () => {
    expect(classifyUserAgent('Mozilla/5.0 (compatible; bingbot/2.0)')).toBe('other_bot');
    expect(classifyUserAgent('CCBot/2.0')).toBe('other_bot');
    expect(classifyUserAgent('curl/8.0.1')).toBe('other_bot');
    expect(classifyUserAgent('python-requests/2.32')).toBe('other_bot');
  });

  it('classifies plain browsers and empty UA as browser', () => {
    expect(
      classifyUserAgent(
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
      ),
    ).toBe('browser');
    expect(classifyUserAgent('')).toBe('browser');
    expect(classifyUserAgent(null)).toBe('browser');
    expect(classifyUserAgent(undefined)).toBe('browser');
  });

  it('is case-insensitive', () => {
    expect(classifyUserAgent('GPTBOT')).toBe('chatgpt');
    expect(classifyUserAgent('claudebot')).toBe('claude');
  });
});

describe('buildAiAccessLogEntry / logAiAccess', () => {
  it('builds a truncated entry with the classified source', () => {
    const entry = buildAiAccessLogEntry({
      userAgent: 'GPTBot/1.2',
      toolName: 'search_shops',
      query: 'akihabara pokemon',
      path: '/api/mcp',
    });
    expect(entry).toMatchObject({
      source: 'chatgpt',
      client_class: 'chatgpt',
      tool_name: 'search_shops',
      query: 'akihabara pokemon',
      path: '/api/mcp',
    });
    expect(isBotClass(entry.client_class)).toBe(true);
    expect(isBotClass('browser')).toBe(false);
  });

  it('writes via the injected client and swallows failures', async () => {
    const insert = vi.fn().mockResolvedValue({});
    await logAiAccess(buildAiAccessLogEntry({ userAgent: 'ClaudeBot', path: '/api/public/shops' }), {
      from: () => ({ insert }),
    });
    expect(insert).toHaveBeenCalledOnce();

    const failingInsert = vi.fn().mockRejectedValue(new Error('db down'));
    await expect(
      logAiAccess(buildAiAccessLogEntry({ userAgent: 'ClaudeBot' }), {
        from: () => ({ insert: failingInsert }),
      }),
    ).resolves.toBeUndefined();
  });
});
