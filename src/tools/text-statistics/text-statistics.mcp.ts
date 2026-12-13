import type { McpTool } from '@/mcp/mcp.types';
import { getTextStatistics } from './text-statistics.service';

export const mcpTools: McpTool[] = [
  {
    name: 'text_statistics',
    title: 'Text statistics',
    description: 'Count the characters (UTF-16 code units), whitespace-separated words, lines and UTF-8 bytes of a text. Returns JSON.',
    keywords: ['count', 'words', 'characters', 'lines', 'bytes', 'length', 'size'],
    input: {
      properties: { text: { type: 'string', description: 'Text to measure.' } },
      required: ['text'],
    },
    run: ({ text }: { text: string }) => getTextStatistics(text),
  },
];
