import type { McpToolInput } from './mcp.types';
import { describe, expect, it } from 'vitest';
import { MAX_STRING_LENGTH, McpInputError, toJsonSchema, validateArguments } from './schema';

const input: McpToolInput = {
  properties: {
    text: { type: 'string', description: 'Text.' },
    mode: { type: 'string', description: 'Mode.', enum: ['a', 'b'], default: 'a' },
    short: { type: 'string', description: 'Short.', maxLength: 3 },
    count: { type: 'integer', description: 'Count.', minimum: 1, maximum: 10, default: 2 },
    ratio: { type: 'number', description: 'Ratio.', minimum: 0, maximum: 1 },
    flag: { type: 'boolean', description: 'Flag.', default: false },
  },
  required: ['text'],
};

describe('mcp schema', () => {
  describe('validateArguments', () => {
    it('returns declared arguments with defaults applied', () => {
      expect({ ...validateArguments(input, { text: 'x', ratio: 0.5 }) }).toEqual({ text: 'x', mode: 'a', count: 2, ratio: 0.5, flag: false });
      expect({ ...validateArguments(input, { text: '', mode: 'b', short: 'abc', count: 10, flag: true }) })
        .toEqual({ text: '', mode: 'b', short: 'abc', count: 10, flag: true });
    });

    it('treats null and undefined as absent', () => {
      expect({ ...validateArguments(input, { text: 'x', mode: null, count: undefined }) }).toEqual({ text: 'x', mode: 'a', count: 2, flag: false });
    });

    it('returns an object without a prototype', () => {
      expect(Object.getPrototypeOf(validateArguments(input, { text: 'x' }))).toBeNull();
    });

    it.each([
      [undefined, 'Arguments must be an object.'],
      [null, 'Arguments must be an object.'],
      ['text', 'Arguments must be an object.'],
      [['x'], 'Arguments must be an object.'],
      [{}, 'Missing required argument "text".'],
      [{ text: null }, 'Missing required argument "text".'],
      [{ text: 1 }, '"text" must be a string.'],
      [{ text: 'x', mode: 'c' }, '"mode" must be one of: a, b.'],
      [{ text: 'x', short: 'abcd' }, '"short" must be at most 3 characters long.'],
      [{ text: 'x'.repeat(MAX_STRING_LENGTH + 1) }, `"text" must be at most ${MAX_STRING_LENGTH} characters long.`],
      [{ text: 'x', count: '2' }, '"count" must be a finite number.'],
      [{ text: 'x', count: 1.5 }, '"count" must be an integer.'],
      [{ text: 'x', count: 0 }, '"count" must be between 1 and 10.'],
      [{ text: 'x', count: 11 }, '"count" must be between 1 and 10.'],
      [{ text: 'x', ratio: Number.NaN }, '"ratio" must be a finite number.'],
      [{ text: 'x', ratio: Number.POSITIVE_INFINITY }, '"ratio" must be a finite number.'],
      [{ text: 'x', flag: 'true' }, '"flag" must be a boolean.'],
      [{ text: 'x', extra: 1 }, 'Unknown argument "extra". Expected: text, mode, short, count, ratio, flag.'],
    ])('rejects %j', (rawArguments, message) => {
      expect(() => validateArguments(input, rawArguments)).toThrow(new McpInputError(message));
    });

    it('never lets a declared maxLength exceed the global ceiling', () => {
      const loose: McpToolInput = { properties: { text: { type: 'string', description: 'Text.', maxLength: MAX_STRING_LENGTH * 10 } } };
      expect(() => validateArguments(loose, { text: 'x'.repeat(MAX_STRING_LENGTH + 1) })).toThrow(McpInputError);
    });

    it('rejects prototype keys instead of treating them as declared', () => {
      expect(() => validateArguments(input, JSON.parse('{"text":"x","__proto__":{"polluted":true}}'))).toThrow('Unknown argument "__proto__"');
      expect(() => validateArguments(input, { text: 'x', constructor: 1 })).toThrow('Unknown argument "constructor"');
      expect(() => validateArguments({ properties: {} }, { toString: 1 })).toThrow('Unknown argument "toString". Expected: none.');
      expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    });
  });

  describe('toJsonSchema', () => {
    it('describes a closed object and adds the string ceiling', () => {
      const schema = toJsonSchema(input);

      expect(schema).toMatchObject({ type: 'object', required: ['text'], additionalProperties: false });
      expect(schema.properties.text).toEqual({ type: 'string', description: 'Text.', maxLength: MAX_STRING_LENGTH });
      expect(schema.properties.short).toEqual({ type: 'string', description: 'Short.', maxLength: 3 });
      expect(schema.properties.count).toEqual({ type: 'integer', description: 'Count.', minimum: 1, maximum: 10, default: 2 });
      expect(toJsonSchema({ properties: {} }).required).toEqual([]);
    });
  });
});
