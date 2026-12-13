import type { ModelContext, WebMcpTool } from './webmcp';
import { describe, expect, it, vi } from 'vitest';
import { getModelContext, registerWebMcpTools } from './webmcp';

function fakeModelContext() {
  const registered: { tool: WebMcpTool; signal?: AbortSignal }[] = [];
  const modelContext: ModelContext = {
    registerTool: vi.fn(async (tool: WebMcpTool, options?: { signal?: AbortSignal }) => {
      registered.push({ tool, signal: options?.signal });
    }),
  };
  return { modelContext, registered };
}

describe('getModelContext', () => {
  it('finds the API on document first, then on navigator', () => {
    const onDocument = { registerTool: () => undefined };
    const onNavigator = { registerTool: () => undefined };
    expect(getModelContext({ document: { modelContext: onDocument }, navigator: { modelContext: onNavigator } })).toBe(onDocument);
    expect(getModelContext({ document: {}, navigator: { modelContext: onNavigator } })).toBe(onNavigator);
  });

  it('is undefined where the browser has no WebMCP', () => {
    expect(getModelContext({ document: {}, navigator: {} })).toBeUndefined();
    expect(getModelContext({ document: { modelContext: {} } })).toBeUndefined();
    expect(getModelContext({})).toBeUndefined();
    expect(getModelContext()).toBeUndefined();
  });
});

describe('registerWebMcpTools', () => {
  it('offers search_tools and run_tool, which run the catalog in the page', async () => {
    const { modelContext, registered } = fakeModelContext();
    const controller = new AbortController();

    expect(await registerWebMcpTools(modelContext, controller.signal)).toEqual(['search_tools', 'run_tool']);
    expect(registered.every(({ signal }) => signal === controller.signal)).toBe(true);

    const byName = new Map(registered.map(({ tool }) => [tool.name, tool]));
    expect(byName.get('run_tool')?.annotations).toMatchObject({ readOnlyHint: true, openWorldHint: false });

    const search = await byName.get('search_tools')!.execute({ query: 'base64' }) as { content: { text: string }[] };
    expect(search.content[0].text).toContain('base64_encode');

    const run = await byName.get('run_tool')!.execute({ name: 'base64_encode', arguments: { text: 'hello' } }) as { content: { text: string }[] };
    expect(run.content[0].text).toBe('aGVsbG8=');

    const unknown = await byName.get('run_tool')!.execute({ name: 'no_such_tool' }) as { isError: boolean };
    expect(unknown.isError).toBe(true);
  }, 60_000);

  it('registers nothing when turned off while loading', async () => {
    const { modelContext } = fakeModelContext();
    const controller = new AbortController();
    const loading = registerWebMcpTools(modelContext, controller.signal, async () => ({ listTools: () => [], callTool: () => undefined }));
    controller.abort();
    expect(await loading).toEqual([]);
    expect(modelContext.registerTool).not.toHaveBeenCalled();
  });
});
