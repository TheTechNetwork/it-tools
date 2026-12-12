import type { McpTool } from '@/mcp/mcp.types';
import { escapeString, unescapeString } from './string-escape.service';

const keywords = ['escape', 'unescape', 'string', 'backslash', 'json', 'literal'];

export const mcpTools: McpTool[] = [
  {
    name: 'escape_string',
    title: 'Escape a string',
    description: 'Backslash-escape text as it would appear inside a double-quoted JSON or JavaScript string literal (without the surrounding quotes): quotes, backslashes, newlines, tabs and control characters are escaped.',
    keywords,
    input: { properties: { text: { type: 'string', description: 'Text to convert.' } }, required: ['text'] },
    run: ({ text }: { text: string }) => escapeString(text),
  },
  {
    name: 'unescape_string',
    title: 'Unescape a string',
    description: 'Turn a backslash-escaped string back into raw text. Understands \\\\, \\\", \\/, \\b, \\f, \\n, \\r, \\t, \\uXXXX and \\xXX.',
    keywords,
    input: { properties: { text: { type: 'string', description: 'Text to convert.' } }, required: ['text'] },
    run: ({ text }: { text: string }) => unescapeString(text),
  },
];
