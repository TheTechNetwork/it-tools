import type { McpTool } from '@/mcp/mcp.types';
import { convertTextToUnicode, convertUnicodeToText } from './text-to-unicode.service';

const keywords = ['unicode', 'entities', 'html', 'character reference', 'code point'];

export const mcpTools: McpTool[] = [
  {
    name: 'text_to_unicode',
    title: 'Convert text to Unicode entities',
    description: 'Convert every character of a text to a decimal HTML numeric character reference (e.g. "A" becomes "&#65;").',
    keywords,
    input: { properties: { text: { type: 'string', description: 'Text to convert.' } }, required: ['text'] },
    run: ({ text }: { text: string }) => convertTextToUnicode(text),
  },
  {
    name: 'unicode_to_text',
    title: 'Convert Unicode entities to text',
    description: 'Replace decimal HTML numeric character references (e.g. "&#65;") in a text with the characters they stand for. Other text is left as is.',
    keywords,
    input: { properties: { text: { type: 'string', description: 'Text to convert.' } }, required: ['text'] },
    run: ({ text }: { text: string }) => convertUnicodeToText(text),
  },
];
