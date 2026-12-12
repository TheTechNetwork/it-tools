import type { McpTool } from '@/mcp/mcp.types';
import { arabicToRoman, isValidRomanNumber, MAX_ARABIC_TO_ROMAN, MIN_ARABIC_TO_ROMAN, romanToArabic } from './roman-numeral-converter.service';

export const mcpTools: McpTool[] = [
  {
    name: 'number_to_roman',
    title: 'Number to Roman numeral',
    description: `Convert an integer from ${MIN_ARABIC_TO_ROMAN} to ${MAX_ARABIC_TO_ROMAN} to a Roman numeral, e.g. 1994 -> MCMXCIV.`,
    keywords: ['roman', 'numeral', 'convert'],
    input: { properties: { number: { type: 'integer', description: 'Number to convert.', minimum: MIN_ARABIC_TO_ROMAN, maximum: MAX_ARABIC_TO_ROMAN } }, required: ['number'] },
    run: ({ number }: { number: number }) => arabicToRoman(number),
  },
  {
    name: 'roman_to_number',
    title: 'Roman numeral to number',
    description: 'Convert a Roman numeral to an integer, e.g. MCMXCIV -> 1994. Fails on an invalid numeral.',
    keywords: ['roman', 'numeral', 'convert'],
    input: { properties: { roman: { type: 'string', description: 'Roman numeral, upper case.', maxLength: 30 } }, required: ['roman'] },
    run: ({ roman }: { roman: string }) => {
      if (!isValidRomanNumber(roman)) {
        throw new Error('Not a valid Roman numeral.');
      }
      return romanToArabic(roman);
    },
  },
];
