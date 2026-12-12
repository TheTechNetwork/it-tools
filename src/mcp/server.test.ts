import type { McpTool } from './mcp.types';
import { describe, expect, it } from 'vitest';
import { createMcpServer, MAX_ERROR_LENGTH, MAX_OUTPUT_LENGTH, SUPPORTED_PROTOCOL_VERSIONS } from './server';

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

const server = createMcpServer({ tools, version: '1.2.3' });

function request(method: string, params?: unknown, id: string | number = 1) {
  return server.handleMessage({ jsonrpc: '2.0', id, method, params }) as any;
}

function call(name: string, args?: unknown) {
  return request('tools/call', { name, arguments: args }).result;
}

function runTool(name: unknown, args?: unknown) {
  return call('run_tool', { name, arguments: args });
}

describe('mcp server', () => {
  describe('lifecycle', () => {
    it('answers initialize with the requested protocol version when supported', () => {
      for (const protocolVersion of SUPPORTED_PROTOCOL_VERSIONS) {
        expect(request('initialize', { protocolVersion }).result).toMatchObject({
          protocolVersion,
          capabilities: { tools: { listChanged: false } },
          serverInfo: { name: 'it-tools', title: 'IT-Tools', version: '1.2.3' },
        });
      }
    });

    it('falls back to its latest version for an unknown or missing one', () => {
      expect(request('initialize', { protocolVersion: '1999-01-01' }).result.protocolVersion).toBe(SUPPORTED_PROTOCOL_VERSIONS[0]);
      expect(request('initialize').result.protocolVersion).toBe(SUPPORTED_PROTOCOL_VERSIONS[0]);
    });

    it('answers ping and echoes the request id', () => {
      expect(request('ping', undefined, 'abc')).toEqual({ jsonrpc: '2.0', id: 'abc', result: {} });
      expect(request('ping', undefined, 0)).toEqual({ jsonrpc: '2.0', id: 0, result: {} });
    });

    it('does not answer notifications', () => {
      expect(server.handleMessage({ jsonrpc: '2.0', method: 'notifications/initialized' })).toBeUndefined();
      expect(server.handleMessage({ jsonrpc: '2.0', method: 'tools/call', params: { name: 'run_tool' } })).toBeUndefined();
    });

    it('ignores responses to requests it never sent', () => {
      expect(server.handleMessage({ jsonrpc: '2.0', id: 1, result: {} })).toBeUndefined();
      expect(server.handleMessage({ jsonrpc: '2.0', id: 1, error: { code: 1, message: 'x' } })).toBeUndefined();
    });
  });

  describe('errors', () => {
    it.each([null, 1, 'text', [], [{ jsonrpc: '2.0', id: 1, method: 'ping' }], {}, { id: 1, method: 'ping' }, { jsonrpc: '1.0', id: 1, method: 'ping' }, { jsonrpc: '2.0', id: 1, method: 5 }])(
      'rejects %j as an invalid request',
      (message) => {
        expect(server.handleMessage(message)).toEqual({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid request.' } });
      },
    );

    it('rejects ids that are not strings or numbers', () => {
      expect(server.handleMessage({ jsonrpc: '2.0', id: null, method: 'ping' })).toMatchObject({ id: null, error: { code: -32600 } });
      expect(server.handleMessage({ jsonrpc: '2.0', id: {}, method: 'ping' })).toMatchObject({ id: null, error: { code: -32600 } });
    });

    it('reports unknown methods', () => {
      expect(request('resources/list')).toEqual({ jsonrpc: '2.0', id: 1, error: { code: -32601, message: 'Method not found.' } });
      expect(request('constructor').error.code).toBe(-32601);
    });

    it('reports unknown top-level tools and malformed calls as invalid params', () => {
      expect(request('tools/call', { name: 'echo_upper', arguments: { text: 'x' } }).error.code).toBe(-32602);
      expect(request('tools/call', { name: 7 }).error.code).toBe(-32602);
      expect(request('tools/call').error.code).toBe(-32602);
      expect(request('tools/call', []).error.code).toBe(-32602);
    });
  });

  describe('tools/list', () => {
    it('lists only the two meta tools, annotated as read-only', () => {
      const { tools: listed } = request('tools/list').result;

      expect(listed.map((tool: any) => tool.name)).toEqual(['search_tools', 'run_tool']);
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

  describe('handleLine', () => {
    it('parses a line and serializes the response', () => {
      expect(JSON.parse(server.handleLine('{"jsonrpc":"2.0","id":9,"method":"ping"}')!)).toEqual({ jsonrpc: '2.0', id: 9, result: {} });
    });

    it('returns nothing for a notification', () => {
      expect(server.handleLine('{"jsonrpc":"2.0","method":"notifications/initialized"}')).toBeUndefined();
    });

    it('reports unparseable input as a parse error', () => {
      expect(JSON.parse(server.handleLine('{not json')!)).toEqual({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error.' } });
    });
  });
});
