// WebMCP (https://github.com/webmachinelearning/webmcp): lets an AI agent built
// into the visitor's browser use the site's tools in the page itself, so the
// input never leaves the device. Off by default: the visitor turns it on in the
// About page (see ./use-webmcp.ts), and nothing is registered in browsers
// without the API.
//
// The page offers the same two tools as the local MCP server (search_tools and
// run_tool over the opt-in catalog in src/mcp/catalog.ts), from the same
// handlers (src/mcp/tool-handlers.ts), so the limits on input and output size
// apply here too.

export interface WebMcpTool {
  name: string;
  title?: string;
  description: string;
  inputSchema: object;
  annotations?: object;
  execute: (input: Record<string, unknown>) => unknown;
}

export interface ModelContext {
  registerTool: (tool: WebMcpTool, options?: { signal?: AbortSignal }) => unknown;
}

interface ToolHandlers {
  listTools: () => { name: string; title?: string; description: string; inputSchema: object; annotations?: object }[];
  callTool: (params: unknown) => unknown;
}

// The spec puts the API on `document.modelContext`; early previews used
// `navigator.modelContext`.
export function getModelContext(scope: { document?: unknown; navigator?: unknown } = globalThis): ModelContext | undefined {
  for (const host of [scope.document, scope.navigator]) {
    const candidate = (host as { modelContext?: Partial<ModelContext> } | undefined)?.modelContext;
    if (candidate && typeof candidate.registerTool === 'function') {
      return candidate as ModelContext;
    }
  }
  return undefined;
}

// Loaded only once the visitor turns the feature on, so the catalog's code is
// not in the app's main bundle.
async function loadCatalogHandlers(): Promise<ToolHandlers> {
  const [{ mcpCatalog }, { createToolHandlers }] = await Promise.all([import('@/mcp/catalog'), import('@/mcp/tool-handlers')]);
  return createToolHandlers({ tools: mcpCatalog });
}

// Registers the tools until `signal` is aborted. Returns the registered names.
export async function registerWebMcpTools(
  modelContext: ModelContext,
  signal: AbortSignal,
  loadHandlers: () => Promise<ToolHandlers> = loadCatalogHandlers,
): Promise<string[]> {
  const { listTools, callTool } = await loadHandlers();
  if (signal.aborted) {
    return [];
  }

  const tools = listTools();
  await Promise.all(tools.map(({ name, title, description, inputSchema, annotations }) =>
    modelContext.registerTool(
      { name, title, description, inputSchema, annotations, execute: input => callTool({ name, arguments: input }) },
      { signal },
    )));
  return tools.map(({ name }) => name);
}
