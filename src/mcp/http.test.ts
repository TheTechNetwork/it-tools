import type { McpRateLimiter } from './http';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { describe, expect, it } from 'vitest';
import { createDirectoryServer, MAX_QUERY_LENGTH } from './directory-server';
import { siteDirectory } from './directory.data';
import { createMcpHttpHandler, DEFAULT_MAX_BODY_BYTES, MCP_PATH, rateLimitKey } from './http';
import worker from './worker';

const url = `https://mcp.test${MCP_PATH}`;
const allowAll: McpRateLimiter = { limit: async () => ({ success: true }) };
const failingLimiter: McpRateLimiter = {
  limit: async () => {
    throw new Error('unavailable');
  },
};
const jsonHeaders = { 'content-type': 'application/json', 'accept': 'application/json, text/event-stream' };

function createHandler(rateLimiter: McpRateLimiter | undefined = allowAll) {
  return createMcpHttpHandler({ createServer: () => createDirectoryServer({ tools: siteDirectory, version: '1.2.3', siteUrl: 'https://mcp.test' }), rateLimiter });
}

function post(body: unknown, { handler = createHandler(), headers = jsonHeaders }: { handler?: ReturnType<typeof createHandler>; headers?: Record<string, string> } = {}) {
  const request = new Request(url, { method: 'POST', headers, body: typeof body === 'string' ? body : JSON.stringify(body) });
  return handler(request, { clientKey: 'client' });
}

function findCall(query: string) {
  return { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'find_tool', arguments: { query } } };
}

async function expectError(response: Response, status: number, code: number) {
  expect(response.status).toBe(status);
  expect(response.headers.get('content-type')).toBe('application/json');
  expect(response.headers.get('cache-control')).toBe('no-store');
  const body = await response.json();
  expect(body).toMatchObject({ jsonrpc: '2.0', id: null, error: { code } });
  return body.error.message as string;
}

describe('mcp http endpoint', () => {
  describe('with the official SDK client', () => {
    it('initializes, lists and finds tool pages over streamable HTTP, and runs nothing', async () => {
      const handler = createHandler();
      const transport = new StreamableHTTPClientTransport(new URL(url), {
        fetch: (input, init) => handler(new Request(input as string | URL, init), { clientKey: 'client' }),
      });
      const client = new Client({ name: 'test', version: '1.0.0' });
      await client.connect(transport);

      expect(client.getServerVersion()).toMatchObject({ name: 'it-tools', version: '1.2.3' });
      expect(client.getInstructions()).toMatch(/does not run them/);
      expect((await client.listTools()).tools.map(tool => tool.name)).toEqual(['find_tool']);

      const search = await client.callTool({ name: 'find_tool', arguments: { query: 'base64 string' } });
      const found = JSON.parse((search.content as { text: string }[])[0].text);
      expect(found.tools[0]).toMatchObject({
        title: 'Base64 string encoder/decoder',
        url: 'https://mcp.test/base64-string-converter',
        local_mcp_tools: ['base64_encode', 'base64_decode'],
      });

      // There is no way to run a tool remotely.
      await expect(client.callTool({ name: 'run_tool', arguments: { name: 'base64_encode', arguments: { text: 'secret' } } })).rejects.toThrow(/does not run tools/);

      await client.close();
    });
  });

  describe('request limits', () => {
    it('answers CORS preflight without touching the rate limiter', async () => {
      const handler = createHandler(failingLimiter);
      const response = await handler(new Request(url, { method: 'OPTIONS' }), { clientKey: 'client' });

      expect(response.status).toBe(204);
      expect(response.headers.get('access-control-allow-origin')).toBe('*');
      expect(response.headers.get('access-control-allow-methods')).toBe('POST, OPTIONS');
    });

    it.each(['GET', 'DELETE', 'PUT'])('refuses %s', async (method) => {
      const response = await createHandler()(new Request(url, { method }), { clientKey: 'client' });

      await expectError(response, 405, -32000);
      expect(response.headers.get('allow')).toBe('POST, OPTIONS');
    });

    it('refuses to run without a rate limiter', async () => {
      const handler = createMcpHttpHandler({ createServer: () => createDirectoryServer({ tools: siteDirectory, version: '1.2.3', siteUrl: 'https://mcp.test' }), rateLimiter: undefined });

      await expectError(await post(findCall('a'), { handler }), 503, -32000);
    });

    it('fails closed when the rate limiter errors', async () => {
      const handler = createHandler(failingLimiter);

      await expectError(await post(findCall('a'), { handler }), 503, -32000);
    });

    it('answers 429 once the client is over its budget, keyed by client', async () => {
      const seen: string[] = [];
      const handler = createHandler({
        limit: async ({ key }) => {
          seen.push(key);
          return { success: seen.length <= 2 };
        },
      });
      const call = () => handler(new Request(url, { method: 'POST', headers: jsonHeaders, body: JSON.stringify(findCall('a')) }), { clientKey: '203.0.113.7' });

      expect((await call()).status).toBe(200);
      expect((await call()).status).toBe(200);
      const limited = await call();
      await expectError(limited, 429, -32000);
      expect(limited.headers.get('retry-after')).toBe('60');
      expect(seen).toEqual(['203.0.113.7', '203.0.113.7', '203.0.113.7']);
    });

    it('refuses a body over the size limit, declared or not', async () => {
      const big = JSON.stringify(findCall('a'.repeat(DEFAULT_MAX_BODY_BYTES)));
      await expectError(await post(big), 413, -32000);

      // No content-length: the body is a stream and is cut off while reading.
      const stream = new ReadableStream<Uint8Array>({
        pull(controller) {
          controller.enqueue(new TextEncoder().encode('a'.repeat(64 * 1024)));
        },
      });
      const request = new Request(url, { method: 'POST', headers: jsonHeaders, body: stream, duplex: 'half' } as RequestInit);
      await expectError(await createHandler()(request, { clientKey: 'client' }), 413, -32000);
    });

    it('refuses an oversized body from its declared length alone, and an absent body', async () => {
      const declared = new Request(url, { method: 'POST', headers: { ...jsonHeaders, 'content-length': String(DEFAULT_MAX_BODY_BYTES + 1) }, body: '{}' });
      await expectError(await createHandler()(declared, { clientKey: 'client' }), 413, -32000);

      const empty = new Request(url, { method: 'POST', headers: jsonHeaders });
      await expectError(await createHandler()(empty, { clientKey: 'client' }), 400, -32700);
    });

    it('refuses invalid JSON and batches', async () => {
      await expectError(await post('{"jsonrpc":'), 400, -32700);
      await expectError(await post(''), 400, -32700);

      const message = await expectError(await post([findCall('a'), findCall('b')]), 400, -32600);
      expect(message).toMatch(/batch/i);
    });

    it('bounds the query and the number of results', async () => {
      const over = await (await post(findCall('a'.repeat(MAX_QUERY_LENGTH + 1)))).json();
      expect(over.result.isError).toBe(true);

      const tooMany = await (await post({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'find_tool', arguments: { query: '', limit: 11 } } })).json();
      expect(tooMany.result.isError).toBe(true);

      const all = await (await post({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'find_tool', arguments: { query: '', limit: 10 } } })).json();
      expect(JSON.parse(all.result.content[0].text).tools).toHaveLength(10);

      const notText = await (await post({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'find_tool', arguments: { query: 42 } } })).json();
      expect(notText.result.isError).toBe(true);

      // No arguments at all: the first five tools, alphabetically.
      const noArguments = await (await post({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'find_tool' } })).json();
      expect(JSON.parse(noArguments.result.content[0].text).tools).toHaveLength(5);
    });

    it('answers protocol errors from the SDK with the security headers', async () => {
      const response = await post({ jsonrpc: '2.0', id: 1, method: 'resources/list' });
      const body = await response.json();

      expect(body.error.code).toBe(-32601);
      expect(response.headers.get('x-content-type-options')).toBe('nosniff');
      expect(response.headers.get('cache-control')).toBe('no-store');
    });

    it('requires the JSON content type', async () => {
      const response = await post(findCall('a'), { headers: { 'content-type': 'text/plain', 'accept': jsonHeaders.accept } });

      expect(response.status).toBe(415);
    });
  });

  describe('rateLimitKey', () => {
    it.each([
      ['203.0.113.7', '203.0.113.7'],
      ['2001:db8:1:2:3:4:5:6', '2001:db8:1:2::/64'],
      ['2001:0DB8:0001:0002:ffff:ffff:ffff:ffff', '2001:db8:1:2::/64'],
      ['2001:db8::1', '2001:db8:0:0::/64'],
      ['2001:db8:1:2::', '2001:db8:1:2::/64'],
      ['::1', '0:0:0:0::/64'],
      [null, 'unknown'],
      ['', 'unknown'],
    ])('%s -> %s', (ip, key) => {
      expect(rateLimitKey(ip)).toBe(key);
    });
  });

  describe('worker entry', () => {
    it('serves only the MCP path', async () => {
      const response = await worker.fetch(new Request('https://mcp.test/'), { MCP_RATE_LIMITER: allowAll });

      expect(response.status).toBe(404);
    });

    it('rate limits by the connecting IP and fails closed without the binding', async () => {
      const keys: string[] = [];
      const limiter: McpRateLimiter = {
        limit: async ({ key }) => {
          keys.push(key);
          return { success: true };
        },
      };
      const request = () => new Request(url, { method: 'POST', headers: { ...jsonHeaders, 'cf-connecting-ip': '2001:db8:1:2:3:4:5:6' }, body: JSON.stringify(findCall('base64')) });

      const response = await worker.fetch(request(), { MCP_RATE_LIMITER: limiter });
      expect(JSON.parse((await response.json()).result.content[0].text).tools[0].url).toMatch(/^https:\/\/mcp\.test\//);
      expect(keys).toEqual(['2001:db8:1:2::/64']);

      expect((await worker.fetch(request(), {})).status).toBe(503);
    });
  });
});
