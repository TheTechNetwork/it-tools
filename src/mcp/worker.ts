import type { McpRateLimiter } from './http';
import { mcpCatalog } from './catalog';
import { createMcpHttpHandler, MCP_PATH, rateLimitKey } from './http';

// The remote MCP endpoint as a Worker-shaped `fetch` handler. `pnpm
// mcp:build:worker` bundles it into dist-mcp/it-tools-mcp-worker.mjs, and the
// web app's Worker (worker/index.ts, wrangler.toml) sends POST /mcp to it, so it
// is deployed with the site by Workers Builds. Nothing is logged and nothing is
// stored. Everything testable lives in ./http.

interface Env {
  // Rate limiting binding declared in wrangler.toml.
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
