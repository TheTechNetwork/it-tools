import type { McpTool } from '@/mcp/mcp.types';
import { numberToWords, numberToWordsLanguages } from './number-to-words.service';

export const mcpTools: McpTool[] = [
  {
    name: 'number_to_words',
    title: 'Spell a number in words',
    description: 'Write a number out in words, in English by default or in another language (de, es, fr, no = Norwegian Bokmål, pt = Brazilian Portuguese, uk, vi, zh = Simplified Chinese), e.g. "1250.5" -> "one thousand two hundred fifty point five", or in French "mille deux cent cinquante virgule cinq". Accepts negatives and decimals (decimal digits are read one by one); pass the number as a string to keep every digit.',
    keywords: ['number', 'words', 'spell', 'english', 'french', 'german', 'spanish', 'portuguese', 'norwegian', 'ukrainian', 'vietnamese', 'chinese'],
    input: {
      properties: {
        number: { type: 'string', description: 'Decimal number, e.g. "-42" or "3.14".', maxLength: 80 },
        language: { type: 'string', description: 'Language of the words.', enum: numberToWordsLanguages, default: 'en' },
      },
      required: ['number'],
    },
    run: ({ number, language }: { number: string; language?: (typeof numberToWordsLanguages)[number] }) => numberToWords(number, language),
  },
];
