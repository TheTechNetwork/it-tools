import type { ToolHandlerOptions } from './tool-handlers';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { CallToolRequestSchema, ErrorCode, ListToolsRequestSchema, McpError } from '@modelcontextprotocol/sdk/types.js';
import { createToolHandlers } from './tool-handlers';

// The protocol itself (lifecycle, version negotiation, JSON-RPC framing,
// transports) is the official MCP SDK's job. What the server offers is defined
// in ./tool-handlers.

export { createToolHandlers, MAX_ERROR_LENGTH, MAX_OUTPUT_LENGTH } from './tool-handlers';
export type { ToolHandlerOptions } from './tool-handlers';

// The server never asks a client for input, so it needs no JSON Schema engine.
// Replacing the SDK's default (ajv, which compiles schemas with `new Function`)
// keeps the server usable where code generation is forbidden.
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
  server.setRequestHandler(CallToolRequestSchema, async ({ params }) => {
    const result = await callTool(params);
    if (!result) {
      throw new McpError(ErrorCode.InvalidParams, 'Unknown tool. Available tools: search_tools, run_tool.');
    }
    return result;
  });

  return server;
}
