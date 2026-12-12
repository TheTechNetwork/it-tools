import type { McpTool } from './mcp.types';
import { McpInputError, toJsonSchema, validateArguments } from './schema';

// Transport-agnostic MCP server: one JSON-RPC message in, at most one out.
// The catalog is not listed tool-by-tool (it would cost every client turn
// thousands of tokens); clients search it and then run a tool by name.

export const SUPPORTED_PROTOCOL_VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'] as const;
export const MAX_OUTPUT_LENGTH = 1_000_000;
export const MAX_ERROR_LENGTH = 500;
const MAX_SEARCH_RESULTS = 20;

const JSON_RPC_ERRORS = {
  parseError: -32700,
  invalidRequest: -32600,
  methodNotFound: -32601,
  invalidParams: -32602,
} as const;

type JsonRpcId = string | number;
type JsonRpcResponse
  = | { jsonrpc: '2.0'; id: JsonRpcId | null; result: unknown }
    | { jsonrpc: '2.0'; id: JsonRpcId | null; error: { code: number; message: string } };

interface ToolResult { content: { type: 'text'; text: string }[]; isError?: boolean }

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

function describeTool(tool: McpTool) {
  return { name: tool.name, title: tool.title, description: tool.description, inputSchema: toJsonSchema(tool.input) };
}

function searchTools(tools: readonly McpTool[], query: string, limit: number) {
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
    .map(({ tool }) => describeTool(tool));
}

export function createMcpServer({ tools, version }: { tools: readonly McpTool[]; version: string }) {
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
        const matches = searchTools(tools, query, limit);
        return { total: tools.length, returned: matches.length, tools: matches };
      },
    },
  ];

  const runToolDefinition = {
    name: 'run_tool',
    title: 'Run an IT-Tools tool',
    description: 'Run one IT-Tools tool by name. Tools are pure local computations: no network access, no file access, nothing is stored. Get valid names and argument schemas from search_tools.',
    inputSchema: {
      type: 'object',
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
      return textResult(tool.run(validateArguments(tool.input, rawArguments ?? {})));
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

  function dispatch(method: string, params: unknown): { result: unknown } | { error: { code: number; message: string } } {
    switch (method) {
      case 'initialize': {
        const requested = isRecord(params) ? params.protocolVersion : undefined;
        const protocolVersion = SUPPORTED_PROTOCOL_VERSIONS.find(supported => supported === requested) ?? SUPPORTED_PROTOCOL_VERSIONS[0];
        return {
          result: {
            protocolVersion,
            capabilities: { tools: { listChanged: false } },
            serverInfo: { name: 'it-tools', title: 'IT-Tools', version },
            instructions: 'Developer utilities from IT-Tools. Find a tool with search_tools, then run it with run_tool.',
          },
        };
      }
      case 'ping':
        return { result: {} };
      case 'tools/list':
        return { result: { tools: [...metaTools.map(describeTool), runToolDefinition].map(tool => ({ ...tool, annotations })) } };
      case 'tools/call': {
        const result = callTool(params);
        return result ? { result } : { error: { code: JSON_RPC_ERRORS.invalidParams, message: 'Unknown tool. Available tools: search_tools, run_tool.' } };
      }
      default:
        return { error: { code: JSON_RPC_ERRORS.methodNotFound, message: 'Method not found.' } };
    }
  }

  // Returns the response to send, or undefined when none is due (notifications).
  function handleMessage(message: unknown): JsonRpcResponse | undefined {
    if (!isRecord(message) || message.jsonrpc !== '2.0' || typeof message.method !== 'string') {
      // Responses to requests we never sent, and anything that is not JSON-RPC.
      const isResponse = isRecord(message) && ('result' in message || 'error' in message);
      return isResponse ? undefined : { jsonrpc: '2.0', id: null, error: { code: JSON_RPC_ERRORS.invalidRequest, message: 'Invalid request.' } };
    }

    const { id, method, params } = message;
    if (id === undefined) {
      return undefined;
    }
    if (typeof id !== 'string' && typeof id !== 'number') {
      return { jsonrpc: '2.0', id: null, error: { code: JSON_RPC_ERRORS.invalidRequest, message: 'Invalid request id.' } };
    }

    return { jsonrpc: '2.0', id, ...dispatch(method, params) };
  }

  // Same as handleMessage for one line of serialized JSON.
  function handleLine(line: string): string | undefined {
    let message: unknown;
    try {
      message = JSON.parse(line);
    }
    catch {
      return JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: JSON_RPC_ERRORS.parseError, message: 'Parse error.' } });
    }

    const response = handleMessage(message);
    return response && JSON.stringify(response);
  }

  return { handleMessage, handleLine };
}
