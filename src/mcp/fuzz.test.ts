// Randomised robustness checks for the tool layer: whatever arguments a client
// sends, a call must return a well-formed result (never throw), tool failures
// must surface as short `isError` results, and nothing may leak onto
// Object.prototype. Protocol framing is the MCP SDK's job and is not fuzzed here.
import { sha256 } from '@noble/hashes/sha2.js';
import { describe, expect, it, vi } from 'vitest';
import { mcpCatalog } from './catalog';
import { createToolHandlers } from './server';

// scrypt costs about 0.2 s per encrypt_text call by design, a fixed cost that
// no argument changes (src/mcp/catalog.test.ts runs it for real). Fuzzing is
// about how inputs are handled, so it derives keys with a fast hash instead;
// every other step of encryption and decryption still runs.
vi.mock('@noble/hashes/scrypt.js', () => ({
  scrypt: (password: Uint8Array, salt: Uint8Array) => sha256(new Uint8Array([...salt, ...password])),
}));

// As in the local MCP server: data-loading tools use their bundled data.
vi.stubEnv('SSR', true);

const handlers = createToolHandlers({ tools: mcpCatalog });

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

function randomCall(): unknown {
  if (random(4) === 0) {
    return randomValue();
  }
  return { name: pick(['run_tool', 'search_tools', randomValue()]), arguments: random(2) === 0 ? randomValue() : { name: pick([...atoms, ...mcpCatalog.map(tool => tool.name)]), arguments: randomValue() } };
}

function expectCleanPrototype() {
  expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  expect(Object.keys(Object.prototype)).toEqual([]);
}

const size = 20_000;
const MAX_ENUM_VARIANTS = 16;
const hostileStrings: string[] = [
  // Unclosed quotes and brackets are what made parsers go quadratic or worse
  // (see docs/mcp.md, "Worst-case cost").
  ...['a', ' ', '\n', '-', '_', '1', '.', '%', '[', '{', '(', '"', '\'', '`', ',', '&', '<', 'M', '\u0000', 'é'].map(char => char.repeat(size)),
  ...['aA', 'a ', 'a-', 'a.', '- ', '? ', '😀', '%E0', '&amp;', 'a:\n', '(a', '[a,', '{a:', '<a>', 'a,'].map(chunk => chunk.repeat(size / chunk.length)),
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
  return handlers.callTool({ name: 'run_tool', arguments: { name, arguments: args } })!;
}

describe('mcp fuzzing', () => {
  it('returns a well-formed result, or nothing, for any tools/call parameters', async () => {
    for (let i = 0; i < 20_000; i++) {
      const params = randomCall();
      const result = await handlers.callTool(params);
      if (result === undefined) {
        continue;
      }
      const isWellFormed = result.content.length === 1 && result.content[0].type === 'text' && typeof result.content[0].text === 'string';
      if (!isWellFormed) {
        throw new Error(`Malformed result ${JSON.stringify(result)} for ${JSON.stringify(params)}`);
      }
    }
    expectCleanPrototype();
  });

  it('survives hostile strings on every free-text argument of every tool', async () => {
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
      // Each enum value in turn, so hostile text meets every mode of the tool
      // (the baseline already has the first). A long list of interchangeable
      // values (the ASCII art fonts) is sampled evenly instead.
      const variants = [baseline];
      for (const [key, schema] of Object.entries(tool.input.properties)) {
        if (schema.type === 'string' && schema.enum) {
          const step = Math.ceil(schema.enum.length / MAX_ENUM_VARIANTS);
          variants.push(...schema.enum.filter((_, index) => index > 0 && index % step === 0).map(value => ({ ...baseline, [key]: value })));
        }
      }

      for (const [key, schema] of Object.entries(tool.input.properties)) {
        if (schema.type !== 'string' || schema.enum) {
          continue;
        }
        for (const hostile of hostileStrings) {
          for (const variant of variants) {
            const response = await runTool(tool.name, { ...variant, [key]: hostile.slice(0, schema.maxLength ?? hostile.length) });
            const text = response.content[0].text;
            if (response.isError && text.length > 2000) {
              throw new Error(`${tool.name}: oversized error message (${text.length} chars): ${text.slice(0, 200)}`);
            }
          }
        }
      }
    }
    expectCleanPrototype();
  }, 120_000);
});
