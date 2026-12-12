import type { McpTool } from '@/mcp/mcp.types';
import { inspectString } from './unicode-inspector.service';

export const mcpTools: McpTool[] = [
  {
    name: 'inspect_unicode',
    title: 'Inspect the characters of a text',
    description: 'List every code point of a short text with its U+ notation, decimal value, HTML entity, UTF-8 and UTF-16 bytes and a name for common control and invisible characters. Useful for finding hidden or look-alike characters. Returns a JSON array.',
    keywords: ['unicode', 'code point', 'utf-8', 'utf-16', 'character', 'invisible', 'zero width', 'bytes'],
    input: { properties: { text: { type: 'string', description: 'Text to inspect (at most 500 characters).', maxLength: 500 } }, required: ['text'] },
    run: ({ text }: { text: string }) => inspectString(text),
  },
];
