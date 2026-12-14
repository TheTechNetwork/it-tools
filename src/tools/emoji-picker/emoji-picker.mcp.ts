import type { McpTool } from '@/mcp/mcp.types';
import { searchEmojis } from './emoji-picker.service';

export const mcpTools: McpTool[] = [
  {
    name: 'search_emoji',
    title: 'Search emojis',
    description: 'Search the Unicode emoji list by words of the name, keywords or group (every word must match the start of one), or by the emoji itself or its code point (e.g. "0x1f600"). Returns the best matches with their name, group, code point and JavaScript escape.',
    keywords: ['emoji', 'unicode', 'smiley', 'icon', 'symbol', 'code point'],
    input: {
      properties: {
        query: { type: 'string', description: 'What to look for, e.g. "party", "thumbs up" or "0x1f600".', maxLength: 100 },
        limit: { type: 'integer', description: 'Maximum number of results.', minimum: 1, maximum: 50, default: 10 },
      },
      required: ['query'],
    },
    run: ({ query, limit }: { query: string; limit: number }) => searchEmojis({ query, limit }),
  },
];
