import process from 'node:process';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { mcpCatalog } from './catalog';
import { createMcpServer } from './server';

// Entry point of the bundled stdio server (`pnpm mcp:build`, then `node dist-mcp/it-tools-mcp.mjs`).
// stdout carries protocol messages only; nothing here writes logs, so tool
// arguments never leave the process.
const server = createMcpServer({ tools: mcpCatalog, version: import.meta.env.PACKAGE_VERSION ?? '0.0.0' });

server.connect(new StdioServerTransport(process.stdin, process.stdout)).catch((error) => {
  process.stderr.write(`it-tools MCP server failed to start: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
});
