import { describe, expect, it } from 'vitest';
import { getStringSizeInBytes, getTextStatistics } from './text-statistics.service';

describe('text-statistics', () => {
  describe('getStringSizeInBytes', () => {
    it('should return the size of a string in bytes', () => {
      expect(getStringSizeInBytes('')).toEqual(0);
      expect(getStringSizeInBytes('a')).toEqual(1);
      expect(getStringSizeInBytes('aa')).toEqual(2);
      expect(getStringSizeInBytes('😀')).toEqual(4);
      expect(getStringSizeInBytes('aaaaaaaaaa')).toEqual(10);
    });
  });

  describe('getTextStatistics', () => {
    it('counts characters, words, lines and bytes', () => {
      expect(getTextStatistics('')).toEqual({ characters: 0, words: 0, lines: 0, bytes: 0 });
      expect(getTextStatistics('hello')).toEqual({ characters: 5, words: 1, lines: 1, bytes: 5 });
      expect(getTextStatistics('h\u00E9llo w\u00F6rld\nsecond line \u{1F600}')).toEqual({ characters: 26, words: 5, lines: 2, bytes: 30 });
      expect(getTextStatistics('a\r\nb\rc\nd')).toMatchObject({ lines: 4, words: 4 });
    });
  });
});
