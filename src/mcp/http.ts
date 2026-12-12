import type { McpTool } from './mcp.types';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { createMcpServer } from './server';

// Network-facing entry point: MCP's Streamable HTTP transport, stateless, one
// JSON response per POST. Everything a remote caller could use to make the
// server work harder than a single bounded tool call is refused here, before
// the SDK or a tool sees it. See docs/mcp.md ("Remote endpoint").
//
// This file uses web-standard APIs only (Request/Response), so it runs the same
// in a Cloudflare Worker, in Node and in the unit tests.

// Longest accepted request body. A tool argument is at most `maxStringLength`
// characters; JSON escaping can multiply that by six.
export const DEFAULT_MAX_BODY_BYTES = 256 * 1024;
// Longest accepted string argument on the remote endpoint (the local stdio
// server allows 100,000).
export const REMOTE_MAX_STRING_LENGTH = 20_000;

export const MCP_PATH = '/mcp';

// One rate-limit bucket per IPv4 address, and per /64 for IPv6: a single
// subscriber usually controls a whole /64, so per-address buckets would be free
// to rotate through.
export function rateLimitKey(ip: string | null): string {
  if (!ip) {
    return 'unknown';
  }
  if (!ip.includes(':')) {
    return ip;
  }

  const [head, tail = ''] = ip.toLowerCase().split('::');
  const headGroups = head === '' ? [] : head.split(':');
  const tailGroups = tail === '' ? [] : tail.split(':');
  const missing = ip.includes('::') ? Math.max(0, 8 - headGroups.length - tailGroups.length) : 0;
  const groups = [...headGroups, ...Array.from<string>({ length: missing }).fill('0'), ...tailGroups];

  return `${groups.slice(0, 4).map(group => group.replace(/^0+(?=.)/, '')).join(':')}::/64`;
}

// Shape of Cloudflare's rate limiting binding; anything with the same contract works.
export interface McpRateLimiter {
  limit: (options: { key: string }) => Promise<{ success: boolean }>;
}

export interface McpHttpOptions {
  tools: readonly McpTool[];
  version: string;
  // Required: a deployment without a limiter answers 503 rather than run unmetered.
  rateLimiter: McpRateLimiter | undefined;
  maxBodyBytes?: number;
  maxStringLength?: number;
}

const baseHeaders = {
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
  // The endpoint is public and carries no cookies or credentials, so any
  // origin may call it from a browser.
  'access-control-allow-origin': '*',
};

const preflightHeaders = {
  ...baseHeaders,
  'access-control-allow-methods': 'POST, OPTIONS',
  'access-control-allow-headers': 'content-type, accept, mcp-protocol-version, mcp-session-id',
  'access-control-max-age': '86400',
};

function jsonRpcError(status: number, code: number, message: string, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify({ jsonrpc: '2.0', error: { code, message }, id: null }), {
    status,
    headers: { ...baseHeaders, 'content-type': 'application/json', ...headers },
  });
}

// Reads at most `maxBytes` of the body; stops reading as soon as the limit is passed.
async function readBody(request: Request, maxBytes: number): Promise<string | undefined> {
  if (Number(request.headers.get('content-length')) > maxBytes) {
    return undefined;
  }
  if (request.body === null) {
    return '';
  }

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let received = 0;
  let text = '';

  for (;;) {
    const { done, value } = await reader.read();
    if (done) {
      return text + decoder.decode();
    }
    received += value.byteLength;
    if (received > maxBytes) {
      await reader.cancel();
      return undefined;
    }
    text += decoder.decode(value, { stream: true });
  }
}

export function createMcpHttpHandler({ tools, version, rateLimiter, maxBodyBytes = DEFAULT_MAX_BODY_BYTES, maxStringLength = REMOTE_MAX_STRING_LENGTH }: McpHttpOptions) {
  return async function handleMcpRequest(request: Request, { clientKey }: { clientKey: string }): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: preflightHeaders });
    }

    // Stateless server: there is no stream to GET and no session to DELETE.
    if (request.method !== 'POST') {
      return jsonRpcError(405, -32000, 'Method not allowed. Send JSON-RPC messages with POST.', { allow: 'POST, OPTIONS' });
    }

    if (!rateLimiter) {
      return jsonRpcError(503, -32000, 'The server is not configured to accept requests.');
    }
    let allowed = false;
    try {
      allowed = (await rateLimiter.limit({ key: clientKey })).success;
    }
    catch {
      return jsonRpcError(503, -32000, 'The server cannot accept requests right now. Try again later.', { 'retry-after': '60' });
    }
    if (!allowed) {
      return jsonRpcError(429, -32000, 'Too many requests. Slow down and try again in a minute.', { 'retry-after': '60' });
    }

    const body = await readBody(request, maxBodyBytes);
    if (body === undefined) {
      return jsonRpcError(413, -32000, `Request body too large (limit ${maxBodyBytes} bytes).`);
    }

    let message: unknown;
    try {
      message = JSON.parse(body);
    }
    catch {
      return jsonRpcError(400, -32700, 'Parse error: the request body is not valid JSON.');
    }
    // A batch would multiply the work one rate-limited request can trigger.
    if (Array.isArray(message)) {
      return jsonRpcError(400, -32600, 'Batch requests are not supported. Send one JSON-RPC message per request.');
    }

    const server = createMcpServer({ tools, version, maxStringLength });
    const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });

    try {
      await server.connect(transport);
      const response = await transport.handleRequest(request, { parsedBody: message });

      const headers = new Headers(response.headers);
      for (const [name, value] of Object.entries(baseHeaders)) {
        headers.set(name, value);
      }
      // Buffer the (bounded) body so the server can be closed before returning.
      return new Response(response.body === null ? null : await response.text(), { status: response.status, headers });
    }
    finally {
      await server.close();
    }
  };
}
