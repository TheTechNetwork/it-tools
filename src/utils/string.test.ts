import { describe, expect, it } from 'vitest';
import { capitalize } from './string';

describe('string utils', () => {
  describe('capitalize', () => {
    it('upper-cases the first character and lower-cases the rest', () => {
      expect(capitalize('')).toBe('');
      expect(capitalize('a')).toBe('A');
      expect(capitalize('grinning face')).toBe('Grinning face');
      expect(capitalize('fOO BAR')).toBe('Foo bar');
    });
  });
});
