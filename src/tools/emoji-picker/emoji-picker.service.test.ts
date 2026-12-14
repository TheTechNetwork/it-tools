import { describe, expect, it } from 'vitest';
import { buildEmojiInfos, escapeUnicode, getEmojiCodePoints, searchEmojis } from './emoji-picker.service';

describe('emoji-picker', () => {
  describe('escapeUnicode', () => {
    it('escapes a single BMP character to a padded \\uXXXX sequence', () => {
      expect(escapeUnicode({ emoji: 'A' })).toBe('\\u0041');
    });

    it('escapes each UTF-16 code unit of a surrogate-pair emoji', () => {
      // 😀 is U+1F600, encoded as the surrogate pair D83D DE00
      expect(escapeUnicode({ emoji: '😀' })).toBe('\\ud83d\\ude00');
    });

    it('escapes every code unit of a multi-codepoint emoji', () => {
      // ❤️ is U+2764 U+FE0F
      expect(escapeUnicode({ emoji: '❤️' })).toBe('\\u2764\\ufe0f');
    });

    it('returns an empty string for empty input', () => {
      expect(escapeUnicode({ emoji: '' })).toBe('');
    });
  });

  describe('getEmojiCodePoints', () => {
    it('returns the 0x-prefixed hex code point of the first character', () => {
      expect(getEmojiCodePoints({ emoji: '😀' })).toBe('0x1f600');
    });

    it('reads the full code point of a surrogate pair, not the lead surrogate', () => {
      expect(getEmojiCodePoints({ emoji: '🎉' })).toBe('0x1f389');
    });

    it('handles a plain ASCII character', () => {
      expect(getEmojiCodePoints({ emoji: 'A' })).toBe('0x41');
    });

    it('returns undefined for empty input', () => {
      expect(getEmojiCodePoints({ emoji: '' })).toBeUndefined();
    });
  });

  describe('buildEmojiInfos', () => {
    it('lists every emoji with its title, keywords and escapes', () => {
      const infos = buildEmojiInfos();
      expect(infos.length).toBeGreaterThan(1500);
      expect(infos.find(info => info.emoji === '🎉')).toMatchObject({ title: 'Party popper', codePoints: '0x1f389', unicode: '\\ud83c\\udf89', keywords: expect.arrayContaining(['party']) });
    });
  });

  describe('searchEmojis', () => {
    const emojis = (query: string, limit = 50) => searchEmojis({ query, limit }).map(({ emoji }) => emoji);

    it('ranks an exact name first', () => {
      expect(emojis('thumbs up')[0]).toBe('👍');
      expect(emojis('Red Heart')[0]).toBe('❤️');
    });

    it('needs every word to start a word of the name, keywords or group', () => {
      expect(emojis('flag fr')).toContain('🇫🇷');
      expect(emojis('flag fr')).not.toContain('🇩🇪');
      expect(emojis('art')).toEqual(expect.not.arrayContaining(['🎉']));
    });

    it('finds an emoji by itself or by its code point', () => {
      expect(emojis('😀')).toEqual(['😀']);
      expect(emojis('0x1F600')).toEqual(['😀']);
    });

    it('respects the limit and returns nothing for an empty or unknown query', () => {
      expect(emojis('face', 3)).toHaveLength(3);
      expect(emojis('   ')).toEqual([]);
      expect(emojis('zzqxjvk')).toEqual([]);
    });
  });
});
