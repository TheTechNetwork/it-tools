import process from 'node:process';
import { mcpCatalog } from './catalog';
import { createMcpServer } from './server';
import { serveStdio } from './stdio';

// Entry point of the bundled stdio server (`pnpm mcp:build`, then `node dist-mcp/it-tools-mcp.mjs`).
serveStdio({
  server: createMcpServer({ tools: mcpCatalog, version: import.meta.env.PACKAGE_VERSION ?? '0.0.0' }),
  input: process.stdin,
  output: process.stdout,
});
