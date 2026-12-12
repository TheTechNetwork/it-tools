import type { McpTool } from '@/mcp/mcp.types';
import { textToNatoAlphabet } from './text-to-nato-alphabet.service';

export const mcpTools: McpTool[] = [
  {
    name: 'text_to_nato',
    title: 'Spell text in the NATO alphabet',
    description: 'Spell text with the NATO phonetic alphabet, e.g. "abc" -> "Alpha Bravo Charlie". Characters without a code word are kept as they are.',
    keywords: ['nato', 'phonetic', 'alphabet', 'spell'],
    input: { properties: { text: { type: 'string', description: 'Text to spell.', maxLength: 2000 } }, required: ['text'] },
    run: ({ text }: { text: string }) => textToNatoAlphabet({ text }),
  },
];
