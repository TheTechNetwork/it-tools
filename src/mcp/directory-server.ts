import type { SiteTool } from './directory';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { CallToolRequestSchema, ErrorCode, ListToolsRequestSchema, McpError } from '@modelcontextprotocol/sdk/types.js';
import { findTools } from './directory';
import { noSchemaValidation } from './server';

// The remote MCP endpoint's server: information only. It helps an AI client
// find the right IT-Tools page and says how to run tools locally; it never
// receives or processes user data. Tools run in the user's browser (the page)
// or on the user's machine (the local stdio server in ./main.ts), never here.

export const MAX_QUERY_LENGTH = 200;
export const MAX_FIND_RESULTS = 10;
export const LOCAL_SERVER_DOCS = 'https://github.com/TheTechNetwork/it-tools/blob/main/docs/mcp.md';

const findToolDefinition = {
  name: 'find_tool',
  title: 'Find an IT-Tools page',
  description: `Search the IT-Tools catalog (developer utilities: encoders, converters, generators, parsers, formatters) and get links to the matching tool pages. Each tool runs entirely in the user's browser on that page; nothing is sent to a server. Do not send the user's data here: this server only returns links. Tools listed with local_mcp_tools can also be run on the user's own machine with the local IT-Tools MCP server (${LOCAL_SERVER_DOCS}). An empty query lists tools alphabetically.`,
  inputSchema: {
    type: 'object' as const,
    properties: {
      query: { type: 'string', description: 'What the user wants to do, e.g. "decode a JWT" or "base64".', maxLength: MAX_QUERY_LENGTH },
      limit: { type: 'integer', description: 'Most results to return.', minimum: 1, maximum: MAX_FIND_RESULTS, default: 5 },
    },
    additionalProperties: false,
  },
  annotations: { readOnlyHint: true, openWorldHint: false },
};

function textResult(text: string, isError = false) {
  return { content: [{ type: 'text' as const, text }], ...(isError ? { isError: true } : {}) };
}

export function createDirectoryServer({ tools, version, siteUrl }: { tools: readonly SiteTool[]; version: string; siteUrl: string }) {
  const server = new Server(
    { name: 'it-tools', title: 'IT-Tools', version },
    {
      capabilities: { tools: { listChanged: false } },
      jsonSchemaValidator: noSchemaValidation,
      instructions: `IT-Tools runs every tool on the user's own device. This server only finds tools and links to their pages (find_tool); it does not run them and must not be sent user data. To run tools from an AI client, use the local IT-Tools MCP server on the user's machine: ${LOCAL_SERVER_DOCS}`,
    },
  );

  server.setRequestHandler(ListToolsRequestSchema, () => ({ tools: [findToolDefinition] }));
  server.setRequestHandler(CallToolRequestSchema, ({ params }) => {
    if (params.name !== findToolDefinition.name) {
      throw new McpError(ErrorCode.InvalidParams, `Unknown tool. This server only has find_tool; it does not run tools. Run them locally: ${LOCAL_SERVER_DOCS}`);
    }

    const args: Record<string, unknown> = params.arguments ?? {};
    const query = args.query ?? '';
    const limit = args.limit ?? 5;
    if (typeof query !== 'string' || query.length > MAX_QUERY_LENGTH) {
      return textResult(`"query" must be a string of at most ${MAX_QUERY_LENGTH} characters.`, true);
    }
    if (typeof limit !== 'number' || !Number.isInteger(limit) || limit < 1 || limit > MAX_FIND_RESULTS) {
      return textResult(`"limit" must be an integer from 1 to ${MAX_FIND_RESULTS}.`, true);
    }

    const found = findTools(tools, query, limit).map(tool => ({
      title: tool.title,
      description: tool.description,
      url: new URL(tool.path, siteUrl).href,
      ...(tool.localMcpTools.length > 0 ? { local_mcp_tools: tool.localMcpTools } : {}),
    }));
    return textResult(JSON.stringify({ tools: found }, null, 2));
  });

  return server;
}
