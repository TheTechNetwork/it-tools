import type { McpTool } from '@/mcp/mcp.types';
import { generateNumeronym } from './numeronym-generator.service';

export const mcpTools: McpTool[] = [
  {
    name: 'generate_numeronym',
    title: 'Generate a numeronym',
    description: 'Abbreviate a word as a numeronym: first letter, number of letters in between, last letter (e.g. "internationalization" becomes "i18n").',
    keywords: ['numeronym', 'abbreviation', 'i18n', 'a11y'],
    input: { properties: { word: { type: 'string', description: 'Word to abbreviate.' } }, required: ['word'] },
    run: ({ word }: { word: string }) => generateNumeronym(word),
  },
];
