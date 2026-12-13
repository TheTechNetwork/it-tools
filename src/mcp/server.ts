import type { McpTool } from './mcp.types';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { CallToolRequestSchema, ErrorCode, ListToolsRequestSchema, McpError } from '@modelcontextprotocol/sdk/types.js';
import { MAX_OUTPUT_LENGTH } from './bounds';
import { MAX_STRING_LENGTH, McpInputError, toJsonSchema, validateArguments } from './schema';

// The protocol itself (lifecycle, version negotiation, JSON-RPC framing,
// transports) is the official MCP SDK's job. This file only defines what the
// server offers. The catalog is not listed tool-by-tool (it would cost every
// client turn thousands of tokens); clients search it and then run a tool by
// name.

export { MAX_OUTPUT_LENGTH };
export const MAX_ERROR_LENGTH = 500;
const MAX_SEARCH_RESULTS = 20;

interface ToolResult {
  [key: string]: unknown;
  content: { type: 'text'; text: string }[];
  isError?: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function textResult(value: unknown, { isError = false }: { isError?: boolean } = {}): ToolResult {
  const text = typeof value === 'string' ? value : JSON.stringify(value, null, 2);

  if (text.length > MAX_OUTPUT_LENGTH) {
    return textResult(`The result is too large (${text.length} characters, limit ${MAX_OUTPUT_LENGTH}). Use a smaller input.`, { isError: true });
  }
  return { content: [{ type: 'text', text }], ...(isError ? { isError } : {}) };
}

function describeTool(tool: McpTool, maxStringLength: number) {
  return { name: tool.name, title: tool.title, description: tool.description, inputSchema: toJsonSchema(tool.input, maxStringLength) };
}

function searchTools(tools: readonly McpTool[], query: string, limit: number, maxStringLength: number) {
  const terms = query.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

  return tools
    .map((tool) => {
      const name = tool.name.replace(/_/g, ' ');
      const haystack = [name, tool.title, tool.description, ...(tool.keywords ?? [])].join(' ').toLowerCase();
      const score = terms.reduce((total, term) => total + (name.includes(term) ? 3 : haystack.includes(term) ? 1 : 0), 0);
      return { tool, score };
    })
    .filter(({ score }) => terms.length === 0 || score > 0)
    .sort((a, b) => b.score - a.score || a.tool.name.localeCompare(b.tool.name))
    .slice(0, limit)
    .map(({ tool }) => describeTool(tool, maxStringLength));
}

// What the server offers, independent of any transport: the tool list and the
// handler behind tools/call.
export interface ToolHandlerOptions {
  tools: readonly McpTool[];
  // Longest accepted string argument; capped at MAX_STRING_LENGTH.
  maxStringLength?: number;
}

export function createToolHandlers({ tools, maxStringLength: requestedMaxStringLength = MAX_STRING_LENGTH }: ToolHandlerOptions) {
  const maxStringLength = Math.min(requestedMaxStringLength, MAX_STRING_LENGTH);
  const toolsByName = new Map(tools.map(tool => [tool.name, tool]));

  const metaTools: McpTool[] = [
    {
      name: 'search_tools',
      title: 'Search IT-Tools',
      description: `Search the IT-Tools catalog (${tools.length} developer utilities: encoders, converters, generators, parsers, formatters). Returns up to ${MAX_SEARCH_RESULTS} matching tools with their name, description and input schema. An empty query lists tools alphabetically. Run a returned tool with run_tool.`,
      input: {
        properties: {
          query: { type: 'string', description: 'Keywords describing the task, e.g. "base64 decode" or "uuid".', maxLength: 200, default: '' },
          limit: { type: 'integer', description: 'Maximum number of tools to return.', minimum: 1, maximum: MAX_SEARCH_RESULTS, default: 8 },
        },
      },
      run: ({ query, limit }: { query: string; limit: number }) => {
        const matches = searchTools(tools, query, limit, maxStringLength);
        return { total: tools.length, returned: matches.length, tools: matches };
      },
    },
  ];

  const runToolDefinition = {
    name: 'run_tool',
    title: 'Run an IT-Tools tool',
    description: 'Run one IT-Tools tool by name. Tools are pure local computations: no network access, no file access, nothing is stored. Get valid names and argument schemas from search_tools.',
    inputSchema: {
      type: 'object' as const,
      properties: {
        name: { type: 'string', description: 'Tool name as returned by search_tools, e.g. "base64_encode".' },
        arguments: { type: 'object', description: 'Arguments for the tool, matching its input schema.' },
      },
      required: ['name'],
      additionalProperties: false,
    },
  };

  const annotations = { readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: false };

  function runCatalogTool(tool: McpTool, rawArguments: unknown): ToolResult {
    try {
      return textResult(tool.run(validateArguments(tool.input, rawArguments ?? {}, maxStringLength)));
    }
    catch (error) {
      // Library errors can echo the whole input back; keep the reason short.
      const message = error instanceof Error ? error.message : String(error);
      const reason = message.length > MAX_ERROR_LENGTH ? `${message.slice(0, MAX_ERROR_LENGTH)}...` : message;
      const hint = error instanceof McpInputError ? ` Check the input schema from search_tools.` : '';
      return textResult(`${tool.name} failed: ${reason}${hint}`, { isError: true });
    }
  }

  function callTool(params: unknown): ToolResult | undefined {
    if (!isRecord(params) || typeof params.name !== 'string') {
      return undefined;
    }

    const metaTool = metaTools.find(({ name }) => name === params.name);
    if (metaTool) {
      return runCatalogTool(metaTool, params.arguments);
    }

    if (params.name !== runToolDefinition.name) {
      return undefined;
    }

    const args = params.arguments;
    if (!isRecord(args) || typeof args.name !== 'string') {
      return textResult('run_tool needs a "name" (string) and optional "arguments" (object).', { isError: true });
    }

    const tool = toolsByName.get(args.name);
    if (!tool) {
      return textResult(`Unknown tool "${args.name.slice(0, 100)}". Use search_tools to find valid tool names.`, { isError: true });
    }
    return runCatalogTool(tool, args.arguments);
  }

  function listTools() {
    return [...metaTools.map(tool => describeTool(tool, maxStringLength)), runToolDefinition].map(tool => ({ ...tool, annotations }));
  }

  return { listTools, callTool };
}

// The server never asks a client for input, so it needs no JSON Schema engine.
// Replacing the SDK's default (ajv, which compiles schemas with `new Function`)
// keeps the server usable where code generation is forbidden, e.g. Workers.
export const noSchemaValidation = {
  getValidator: () => () => ({ valid: false as const, data: undefined, errorMessage: 'JSON Schema validation is not available.' }),
};

export function createMcpServer({ tools, version, maxStringLength }: ToolHandlerOptions & { version: string }) {
  const { listTools, callTool } = createToolHandlers({ tools, maxStringLength });

  const server = new Server(
    { name: 'it-tools', title: 'IT-Tools', version },
    {
      capabilities: { tools: { listChanged: false } },
      jsonSchemaValidator: noSchemaValidation,
      instructions: 'Developer utilities from IT-Tools. Find a tool with search_tools, then run it with run_tool.',
    },
  );

  server.setRequestHandler(ListToolsRequestSchema, () => ({ tools: listTools() }));
  server.setRequestHandler(CallToolRequestSchema, ({ params }) => {
    const result = callTool(params);
    if (!result) {
      throw new McpError(ErrorCode.InvalidParams, 'Unknown tool. Available tools: search_tools, run_tool.');
    }
    return result;
  });

  return server;
}
