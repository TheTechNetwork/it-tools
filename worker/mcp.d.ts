// Types for the bundled MCP endpoint (`pnpm mcp:build:worker` writes
// dist-mcp/it-tools-mcp-worker.mjs; wrangler.toml aliases this specifier to it).
declare module 'it-tools-mcp-worker' {
  interface McpEnv {
    MCP_RATE_LIMITER?: { limit: (options: { key: string }) => Promise<{ success: boolean }> };
  }
  const mcpWorker: { fetch: (request: Request, env: McpEnv) => Promise<Response> };
  export default mcpWorker;
}
