import type { IFuseOptions } from 'fuse.js';
import type { EmojiInfo } from './emoji.types';
import emojiKeywords from 'emojilib';
import emojiUnicodeData from 'unicode-emoji-json';
import { capitalize } from '@/utils/string';

export function escapeUnicode({ emoji }: { emoji: string }) {
  return emoji
    .split('')
    .map(unit => `\\u${unit.charCodeAt(0).toString(16).padStart(4, '0')}`)
    .join('');
}

export function getEmojiCodePoints({ emoji }: { emoji: string }) {
  return emoji.codePointAt(0) ? `0x${emoji.codePointAt(0)?.toString(16)}` : undefined;
}

export function buildEmojiInfos(): EmojiInfo[] {
  return Object.entries(emojiUnicodeData).map(([emoji, emojiInfo]) => ({
    ...emojiInfo,
    emoji,
    title: capitalize(emojiInfo.name),
    keywords: emojiKeywords[emoji as keyof typeof emojiKeywords],
    codePoints: getEmojiCodePoints({ emoji }),
    unicode: escapeUnicode({ emoji }),
  }));
}

export const emojiSearchKeys: IFuseOptions<EmojiInfo>['keys'] = ['group', { name: 'name', weight: 3 }, 'keywords', 'unicode', 'codePoints', 'emoji'];

interface EmojiIndexEntry { info: EmojiInfo; name: string; words: string[] }

let emojiIndex: EmojiIndexEntry[] | undefined;

// Word search for the MCP tool: every word of the query must start a word of
// the emoji's name, keywords or group (or the query is the emoji itself or its
// code point). Linear in the emoji list, unlike the page's fuzzy search (Fuse
// takes about a second for a 100-character query over ~1,900 emojis).
export function searchEmojis({ query, limit }: { query: string; limit: number }) {
  emojiIndex ??= buildEmojiInfos().map(info => ({
    info,
    name: info.name.toLowerCase(),
    words: [info.name, info.group, ...info.keywords].join(' ').toLowerCase().split(/[\s_:,&-]+/).filter(Boolean),
  }));

  const normalized = query.trim().toLowerCase();
  const queryWords = normalized.split(/[\s_:,&-]+/).filter(Boolean);
  if (queryWords.length === 0) {
    return [];
  }

  const rank = ({ info, name, words }: EmojiIndexEntry) => {
    if (info.emoji === query.trim() || info.codePoints === normalized || info.unicode === normalized) {
      return 0;
    }
    if (name === normalized) {
      return 1;
    }
    if (!queryWords.every(queryWord => words.some(word => word.startsWith(queryWord)))) {
      return undefined;
    }
    return name.startsWith(normalized) ? 2 : name.includes(normalized) ? 3 : 4;
  };

  return emojiIndex
    .map(entry => ({ entry, score: rank(entry) }))
    .filter((match): match is { entry: EmojiIndexEntry; score: number } => match.score !== undefined)
    .sort((a, b) => a.score - b.score)
    .slice(0, limit)
    .map(({ entry: { info } }) => ({
      emoji: info.emoji,
      name: info.name,
      group: info.group,
      codePoints: info.codePoints,
      unicode: info.unicode,
    }));
}
