import { describe, expect, it } from 'vitest';
import { assertJsonOutputBounded, MAX_NESTING_DEPTH, McpLimitError } from './bounds';

function nested(depth: number): unknown {
  return JSON.parse(`${'['.repeat(depth)}${']'.repeat(depth)}`);
}

describe('assertJsonOutputBounded', () => {
  it('accepts values whose pretty-printed form fits', () => {
    for (const value of [null, 1, 'text', [], {}, { a: [1, 'two', { b: null }] }, nested(MAX_NESTING_DEPTH)]) {
      expect(() => assertJsonOutputBounded(value)).not.toThrow();
    }
  });

  it('refuses values nested deeper than the limit', () => {
    expect(() => assertJsonOutputBounded(nested(MAX_NESTING_DEPTH + 1))).toThrow(McpLimitError);
    expect(() => assertJsonOutputBounded(nested(3), { maxDepth: 2 })).toThrow(/more than 2 levels/);
  });

  it('never under-estimates the length of JSON.stringify', () => {
    const values = [{ a: [1, 'two', { b: null, c: true }], d: 'x'.repeat(50) }, [[[]], [{}], 'q'], nested(40)];
    for (const value of values) {
      for (const indent of [0, 2, 8]) {
        const length = JSON.stringify(value, null, indent).length;
        expect(() => assertJsonOutputBounded(value, { indent, maxLength: length - 1 })).toThrow(/longer than/);
        expect(() => assertJsonOutputBounded(value, { indent, maxLength: length * 3 + 200 })).not.toThrow();
      }
    }
  });

  it('counts a value referenced many times once per reference', () => {
    const shared = Array.from({ length: 1000 }).fill(0);
    const value = Array.from({ length: 1000 }).fill(shared);
    expect(() => assertJsonOutputBounded(value, { indent: 0 })).toThrow(/longer than/);
  });

  it('stops early on a circular value', () => {
    const loop: unknown[] = [];
    loop.push(loop);
    expect(() => assertJsonOutputBounded(loop, { maxDepth: 1_000_000 })).toThrow(/longer than/);
  });
});
