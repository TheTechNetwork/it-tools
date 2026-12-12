import type { McpRateLimiter } from './http';
import { mcpCatalog } from './catalog';
import { createMcpHttpHandler, MCP_PATH, rateLimitKey } from './http';

// Cloudflare Worker entry point for the remote MCP endpoint (`pnpm
// mcp:build:worker`, deployed with wrangler.mcp.toml). It is a separate Worker
// from the one serving the web app, so its CPU limit, rate limit and failures
// stay its own. Nothing is logged and nothing is stored.
//
// A Worker entry module may only export handlers, so everything testable lives
// in ./http.

interface Env {
  // Rate limiting binding declared in wrangler.mcp.toml.
  MCP_RATE_LIMITER?: McpRateLimiter;
}

const version = import.meta.env.PACKAGE_VERSION ?? '0.0.0';

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (new URL(request.url).pathname !== MCP_PATH) {
      return new Response('Not Found', { status: 404, headers: { 'x-content-type-options': 'nosniff' } });
    }

    const handleMcpRequest = createMcpHttpHandler({ tools: mcpCatalog, version, rateLimiter: env.MCP_RATE_LIMITER });
    return handleMcpRequest(request, { clientKey: rateLimitKey(request.headers.get('cf-connecting-ip')) });
  },
};
