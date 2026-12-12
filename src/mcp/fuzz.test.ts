// Randomised robustness checks for the MCP server: whatever a client sends, the
// server must answer with a well-formed JSON-RPC message, tool failures must
// surface as short `isError` results, and nothing may leak onto Object.prototype.
import { describe, expect, it } from 'vitest';
import { mcpCatalog } from './catalog';
import { createMcpServer } from './server';

const server = createMcpServer({ tools: mcpCatalog, version: '0' });

function random(max: number) {
  return Math.floor(Math.random() * max);
}

function pick<T>(items: readonly T[]): T {
  return items[random(items.length)];
}

const atoms: unknown[] = [
  null,
  undefined,
  0,
  -1,
  1e308,
  Number.NaN,
  '',
  'x',
  true,
  false,
  [],
  {},
  '__proto__',
  'constructor',
  'toString',
  'run_tool',
  'search_tools',
  'tools/call',
  'initialize',
  '2.0',
  'base64_encode',
  'jsonrpc',
  'id',
  'method',
  'params',
  'name',
  'arguments',
];

function randomValue(depth = 0): unknown {
  const kind = random(depth > 3 ? 4 : 7);
  if (kind < 4) {
    return pick(atoms);
  }
  if (kind === 4) {
    return Array.from({ length: random(3) }, () => randomValue(depth + 1));
  }
  const object: Record<string, unknown> = {};
  for (let i = random(5); i > 0; i--) {
    object[String(pick(atoms))] = randomValue(depth + 1);
  }
  if (random(3) === 0) {
    // An own, enumerable "__proto__" key - what JSON.parse produces for that name.
    Object.defineProperty(object, '__proto__', { value: randomValue(depth + 1), enumerable: true, writable: true, configurable: true });
  }
  return object;
}

function randomMessage(id: number): unknown {
  if (random(2) === 0) {
    return randomValue();
  }
  return {
    jsonrpc: '2.0',
    id: random(3) === 0 ? randomValue() : id,
    method: pick(['tools/call', 'tools/list', 'initialize', 'ping', String(pick(atoms))]),
    params: random(2) === 0
      ? { name: pick(['run_tool', 'search_tools', randomValue()]), arguments: randomValue() }
      : randomValue(),
  };
}

function expectCleanPrototype() {
  expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  expect(Object.keys(Object.prototype)).toEqual([]);
}

const size = 20_000;
const hostileStrings: string[] = [
  ...['a', ' ', '\n', '-', '_', '1', '.', '%', '[', '{', '&', '<', 'M', '\u0000', 'é'].map(char => char.repeat(size)),
  ...['aA', 'a ', 'a-', 'a.', '- ', '? ', '😀', '%E0', '&amp;', 'a:\n'].map(chunk => chunk.repeat(size / chunk.length)),
  '[['.repeat(2000) + ']]'.repeat(2000),
  `${'{"a":'.repeat(2000)}1${'}'.repeat(2000)}`,
  `"${'\\'.repeat(size - 2)}"`,
  // YAML alias expansion ("billion laughs").
  ['a: &a [x,x,x,x,x,x,x,x,x]', ...'bcdefghi'.split('').map((key, index) => {
    const previous = 'abcdefgh'[index];
    return `${key}: &${key} [${Array.from({ length: 9 }).fill(`*${previous}`).join(',')}]`;
  })].join('\n'),
  `eyJ${'A'.repeat(size)}`,
  [1, 2, 3].map(() => 'A'.repeat(6000)).join('.'),
  'I'.repeat(30),
  `1.1.1.1/${'9'.repeat(30)}`,
  `http://${'a'.repeat(9000)}/?${'a=b&'.repeat(200)}`,
  '{"__proto__":{"polluted":true},"constructor":{"prototype":{"polluted":true}}}',
  '__proto__: {polluted: true}\nconstructor: {prototype: {polluted: true}}',
  '9'.repeat(80),
  `0.${'9'.repeat(70)}`,
  '-'.repeat(40),
];

function runTool(name: string, args: Record<string, unknown>) {
  return server.handleMessage({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'run_tool', arguments: { name, arguments: args } } }) as any;
}

describe('mcp fuzzing', () => {
  it('answers any message with a well-formed JSON-RPC response', () => {
    for (let i = 0; i < 20_000; i++) {
      const message = randomMessage(i);
      const response: any = server.handleMessage(message);
      if (response === undefined) {
        continue;
      }
      const isWellFormed = response.jsonrpc === '2.0' && 'id' in response && ('result' in response) !== ('error' in response);
      if (!isWellFormed) {
        throw new Error(`Malformed response ${JSON.stringify(response)} for ${JSON.stringify(message)}`);
      }
      JSON.stringify(response);
    }
    expectCleanPrototype();
  });

  it('survives hostile strings on every free-text argument of every tool', () => {
    for (const tool of mcpCatalog) {
      const baseline: Record<string, unknown> = {};
      for (const [key, schema] of Object.entries(tool.input.properties)) {
        if (schema.type === 'string') {
          baseline[key] = schema.enum ? schema.enum[0] : 'x';
        }
        else {
          baseline[key] = schema.type === 'boolean' ? true : schema.maximum;
        }
      }
      // Each enum value in turn, so hostile text meets every mode of the tool.
      const variants = [baseline];
      for (const [key, schema] of Object.entries(tool.input.properties)) {
        if (schema.type === 'string' && schema.enum) {
          variants.push(...schema.enum.map(value => ({ ...baseline, [key]: value })));
        }
      }

      for (const [key, schema] of Object.entries(tool.input.properties)) {
        if (schema.type !== 'string' || schema.enum) {
          continue;
        }
        for (const hostile of hostileStrings) {
          for (const variant of variants) {
            const response = runTool(tool.name, { ...variant, [key]: hostile.slice(0, schema.maxLength ?? hostile.length) });
            if (!response.result) {
              throw new Error(`${tool.name}: protocol error ${JSON.stringify(response)}`);
            }
            const text: string = response.result.content[0].text;
            if (response.result.isError && text.length > 2000) {
              throw new Error(`${tool.name}: oversized error message (${text.length} chars): ${text.slice(0, 200)}`);
            }
          }
        }
      }
    }
    expectCleanPrototype();
  }, 120_000);
});
