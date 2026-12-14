import type { McpTool } from './mcp.types';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { describe, expect, it } from 'vitest';
import { createMcpServer, createToolHandlers, MAX_ERROR_LENGTH, MAX_OUTPUT_LENGTH, noSchemaValidation } from './server';

const tools: McpTool[] = [
  {
    name: 'echo_upper',
    title: 'Echo upper',
    description: 'Upper-case some text.',
    keywords: ['shout'],
    input: { properties: { text: { type: 'string', description: 'Text.' } }, required: ['text'] },
    run: ({ text }: { text: string }) => text.toUpperCase(),
  },
  {
    name: 'make_object',
    title: 'Make object',
    description: 'Returns structured data about some text.',
    input: { properties: { size: { type: 'integer', description: 'Size.', minimum: 0, maximum: 2_000_000, default: 1 } } },
    run: ({ size }: { size: number }) => ({ value: 'x'.repeat(size) }),
  },
  {
    name: 'always_fails',
    title: 'Always fails',
    description: 'Throws.',
    input: {
      properties: {
        asString: { type: 'boolean', description: 'Throw a string.', default: false },
        echo: { type: 'string', description: 'Text repeated in the error message.', default: '' },
      },
    },
    run: ({ asString, echo }: { asString: boolean; echo: string }) => {
      throw asString ? 'plain string' : new Error(`boom${echo}`);
    },
  },
];

const handlers = createToolHandlers({ tools });

// Kept out of `tools`, whose size the listing tests check.
const loadLater: McpTool = {

  name: 'load_later',
  title: 'Load later',
  description: 'Answers asynchronously, like a tool that loads data first.',
  input: { properties: { fail: { type: 'boolean', description: 'Reject instead.', default: false } } },
  run: async ({ fail }: { fail: boolean }) => {
    await Promise.resolve();
    if (fail) {
      throw new Error('could not load');
    }
    return { loaded: true };
  },
};
const asyncTools = [...tools, loadLater];
const asyncHandlers = createToolHandlers({ tools: asyncTools });

function call(name: unknown, args?: unknown) {
  return handlers.callTool({ name, arguments: args }) as any;
}

function runTool(name: unknown, args?: unknown) {
  return call('run_tool', { name, arguments: args });
}

describe('mcp server', () => {
  describe('over the protocol (official SDK client)', () => {
    async function connect() {
      const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
      const client = new Client({ name: 'test-client', version: '0.0.0' });
      await Promise.all([createMcpServer({ tools, version: '1.2.3' }).connect(serverTransport), client.connect(clientTransport)]);
      return client;
    }

    it('introduces itself and advertises only tools', async () => {
      const client = await connect();

      expect(client.getServerVersion()).toMatchObject({ name: 'it-tools', title: 'IT-Tools', version: '1.2.3' });
      expect(client.getServerCapabilities()).toEqual({ tools: { listChanged: false } });
      expect(client.getInstructions()).toContain('search_tools');
      await expect(client.ping()).resolves.toEqual({});
    });

    it('lists, searches and runs tools', async () => {
      const client = await connect();

      expect((await client.listTools()).tools.map(tool => tool.name)).toEqual(['search_tools', 'run_tool']);

      const search: any = await client.callTool({ name: 'search_tools', arguments: { query: 'shout' } });
      expect(JSON.parse(search.content[0].text).tools.map((tool: any) => tool.name)).toEqual(['echo_upper']);

      await expect(client.callTool({ name: 'run_tool', arguments: { name: 'echo_upper', arguments: { text: 'hi' } } }))
        .resolves
        .toEqual({ content: [{ type: 'text', text: 'HI' }] });
      await expect(client.callTool({ name: 'run_tool', arguments: { name: 'always_fails' } }))
        .resolves
        .toEqual({ isError: true, content: [{ type: 'text', text: 'always_fails failed: boom' }] });
    });

    it('rejects a catalog tool called directly, and methods it does not offer', async () => {
      const client = await connect();

      await expect(client.callTool({ name: 'echo_upper', arguments: { text: 'x' } })).rejects.toMatchObject({ code: -32602 });
      await expect(client.listResources()).rejects.toMatchObject({ code: -32601 });
    });
  });

  describe('callTool', () => {
    it('returns nothing for an unknown top-level tool or a malformed call', () => {
      expect(call('echo_upper', { text: 'x' })).toBeUndefined();
      expect(call(7)).toBeUndefined();
      expect(handlers.callTool(undefined)).toBeUndefined();
      expect(handlers.callTool([])).toBeUndefined();
    });
  });

  describe('tools/list', () => {
    it('lists only the two meta tools, annotated as read-only', () => {
      const listed = handlers.listTools();

      expect(listed.map(tool => tool.name)).toEqual(['search_tools', 'run_tool']);
      for (const tool of listed) {
        expect(tool.title).toBeTruthy();
        expect(tool.inputSchema).toMatchObject({ type: 'object', additionalProperties: false });
        expect(tool.annotations).toEqual({ readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: false });
      }
      expect(listed[0].description).toContain('3 developer utilities');
    });
  });

  describe('search_tools', () => {
    function search(args?: unknown) {
      return JSON.parse(call('search_tools', args).content[0].text);
    }

    it('lists every tool alphabetically for an empty query', () => {
      const result = search();
      expect(result).toMatchObject({ total: 3, returned: 3 });
      expect(result.tools.map((tool: any) => tool.name)).toEqual(['always_fails', 'echo_upper', 'make_object']);
      expect(result.tools[1]).toEqual({
        name: 'echo_upper',
        title: 'Echo upper',
        description: 'Upper-case some text.',
        inputSchema: { type: 'object', properties: { text: { type: 'string', description: 'Text.', maxLength: 100_000 } }, required: ['text'], additionalProperties: false },
      });
    });

    it('matches names, descriptions and keywords, names first', () => {
      expect(search({ query: 'shout' }).tools.map((tool: any) => tool.name)).toEqual(['echo_upper']);
      expect(search({ query: 'ECHO' }).tools.map((tool: any) => tool.name)).toEqual(['echo_upper']);
      expect(search({ query: 'text object' }).tools.map((tool: any) => tool.name)).toEqual(['make_object', 'echo_upper']);
      expect(search({ query: 'nothing-matches' })).toMatchObject({ total: 3, returned: 0, tools: [] });
    });

    it('honours the limit and validates its own arguments', () => {
      expect(search({ limit: 1 }).tools).toHaveLength(1);
      expect(call('search_tools', { limit: 0 })).toMatchObject({ isError: true });
      expect(call('search_tools', { nope: 1 }).content[0].text).toContain('Unknown argument "nope"');
    });
  });

  describe('run_tool', () => {
    it('runs a catalog tool and returns strings as they are', () => {
      expect(runTool('echo_upper', { text: 'héllo' })).toEqual({ content: [{ type: 'text', text: 'HÉLLO' }] });
    });

    it('returns structured results as pretty JSON, applying defaults when arguments are omitted', () => {
      expect(runTool('make_object').content[0].text).toBe('{\n  "value": "x"\n}');
    });

    it('reports invalid arguments as a tool error with a hint', () => {
      const result = runTool('echo_upper', { text: 5 });
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toBe('echo_upper failed: "text" must be a string. Check the input schema from search_tools.');
    });

    it('reports a throwing tool as a tool error, without a stack trace', () => {
      expect(runTool('always_fails')).toEqual({ isError: true, content: [{ type: 'text', text: 'always_fails failed: boom' }] });
      expect(runTool('always_fails', { asString: true }).content[0].text).toBe('always_fails failed: plain string');
    });

    it('reports unknown tools, including prototype property names', () => {
      for (const name of ['nope', 'constructor', '__proto__', 'search_tools', 'run_tool']) {
        const result = runTool(name);
        expect(result.isError).toBe(true);
        expect(result.content[0].text).toContain('Unknown tool');
      }
      expect(runTool('x'.repeat(5000)).content[0].text.length).toBeLessThan(250);
    });

    it('reports a malformed run_tool call', () => {
      expect(runTool(5)).toMatchObject({ isError: true });
      expect(call('run_tool')).toMatchObject({ isError: true });
      expect(call('run_tool', 'echo_upper')).toMatchObject({ isError: true });
    });

    it('truncates an error message that echoes a large input', () => {
      const result = runTool('always_fails', { echo: 'x'.repeat(50_000) });
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toBe(`always_fails failed: boom${'x'.repeat(MAX_ERROR_LENGTH - 4)}...`);
    });

    it('refuses to return an oversized result', () => {
      const result = runTool('make_object', { size: MAX_OUTPUT_LENGTH });
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('too large');
      expect(result.content[0].text.length).toBeLessThan(200);
    });
  });

  describe('asynchronous tools', () => {
    it('awaits a tool that returns a promise', async () => {
      const result = asyncHandlers.callTool({ name: 'run_tool', arguments: { name: 'load_later' } });
      expect(result).toBeInstanceOf(Promise);
      expect(await result).toEqual({ content: [{ type: 'text', text: JSON.stringify({ loaded: true }, null, 2) }] });
    });

    it('turns a rejected promise into an error result', async () => {
      expect(await asyncHandlers.callTool({ name: 'run_tool', arguments: { name: 'load_later', arguments: { fail: true } } }))
        .toEqual({ content: [{ type: 'text', text: 'load_later failed: could not load' }], isError: true });
    });

    it('answers over the protocol once the promise settles', async () => {
      const client = new Client({ name: 'test', version: '1.0.0' });
      const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
      await createMcpServer({ tools: asyncTools, version: '1.0.0' }).connect(serverTransport);
      await client.connect(clientTransport);
      await expect(client.callTool({ name: 'run_tool', arguments: { name: 'load_later' } }))
        .resolves
        .toMatchObject({ content: [{ type: 'text', text: JSON.stringify({ loaded: true }, null, 2) }] });
      await client.close();
    });
  });

  describe('limits', () => {
    it('lets a server lower the string limit but never raise it', async () => {
      const lowered = createToolHandlers({ tools, maxStringLength: 5 });
      expect((await lowered.callTool({ name: 'run_tool', arguments: { name: 'echo_upper', arguments: { text: 'abcde' } } }))!.isError).toBeUndefined();
      expect((await lowered.callTool({ name: 'run_tool', arguments: { name: 'echo_upper', arguments: { text: 'abcdef' } } }))!.isError).toBe(true);

      const raised = createToolHandlers({ tools, maxStringLength: 10_000_000 });
      expect((await raised.callTool({ name: 'run_tool', arguments: { name: 'echo_upper', arguments: { text: 'a'.repeat(100_001) } } }))!.isError).toBe(true);
    });

    it('never validates client-supplied JSON Schema', () => {
      expect(noSchemaValidation.getValidator()()).toMatchObject({ valid: false });
    });
  });
});
