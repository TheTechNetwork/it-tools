import type { McpRateLimiter } from './http';
import { createDirectoryServer } from './directory-server';
import { siteDirectory } from './directory.data';
import { createMcpHttpHandler, MCP_PATH, rateLimitKey } from './http';

// The remote MCP endpoint as a Worker-shaped `fetch` handler. `pnpm
// mcp:build:worker` bundles it into dist-mcp/it-tools-mcp-worker.mjs, and the
// web app's Worker (worker/index.ts, wrangler.toml) sends /mcp to it, so it is
// deployed with the site by Workers Builds.
//
// Information only: it finds tools and links to their pages. It never runs a
// tool, so no user data reaches it, and no tool code is in this bundle (the
// directory is built from the tools' source text). Nothing is logged or stored.
// Everything testable lives in ./http and ./directory-server.

interface Env {
  // Rate limiting binding declared in wrangler.toml.
  MCP_RATE_LIMITER?: McpRateLimiter;
}

const version = import.meta.env.PACKAGE_VERSION ?? '0.0.0';

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname !== MCP_PATH) {
      return new Response('Not Found', { status: 404, headers: { 'x-content-type-options': 'nosniff' } });
    }

    const handleMcpRequest = createMcpHttpHandler({
      createServer: () => createDirectoryServer({ tools: siteDirectory, version, siteUrl: url.origin }),
      rateLimiter: env.MCP_RATE_LIMITER,
    });
    return handleMcpRequest(request, { clientKey: rateLimitKey(request.headers.get('cf-connecting-ip')) });
  },
};
