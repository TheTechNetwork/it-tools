import type { McpTool } from '@/mcp/mcp.types';
import { numberToWords } from './number-to-words.service';

export const mcpTools: McpTool[] = [
  {
    name: 'number_to_words',
    title: 'Spell a number in English',
    description: 'Write a number out in English words, e.g. "1250.5" -> "one thousand two hundred fifty point five". Accepts negatives and decimals; pass the number as a string to keep every digit.',
    keywords: ['number', 'words', 'spell', 'english'],
    input: { properties: { number: { type: 'string', description: 'Decimal number, e.g. "-42" or "3.14".', maxLength: 80 } }, required: ['number'] },
    run: ({ number }: { number: string }) => numberToWords(number),
  },
];
