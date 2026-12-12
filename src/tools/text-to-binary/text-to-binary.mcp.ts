import type { McpTool } from '@/mcp/mcp.types';
import { convertAsciiBinaryToText, convertTextToAsciiBinary } from './text-to-binary.models';

const keywords = ['binary', 'ascii', 'bits', 'text', 'convert'];

export const mcpTools: McpTool[] = [
  {
    name: 'text_to_binary',
    title: 'Convert text to binary',
    description: 'Convert text to space-separated binary, one 8-bit group per character (ASCII / Latin-1 text; other characters give longer groups).',
    keywords,
    input: { properties: { text: { type: 'string', description: 'Text to convert.' } }, required: ['text'] },
    run: ({ text }: { text: string }) => convertTextToAsciiBinary(text),
  },
  {
    name: 'binary_to_text',
    title: 'Convert binary to text',
    description: 'Convert binary digits (8 bits per character; spaces and other separators are ignored) back to text. Fails if the number of bits is not a multiple of 8.',
    keywords,
    input: { properties: { text: { type: 'string', description: 'Text to convert.' } }, required: ['text'] },
    run: ({ text }: { text: string }) => convertAsciiBinaryToText(text),
  },
];
