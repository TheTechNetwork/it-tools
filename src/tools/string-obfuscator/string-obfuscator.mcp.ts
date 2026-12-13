import type { McpTool } from '@/mcp/mcp.types';
import { obfuscateString } from './string-obfuscator.service';

export const mcpTools: McpTool[] = [
  {
    name: 'obfuscate_string',
    title: 'Obfuscate a string',
    description: 'Mask a string (a secret, token or IBAN) so it can be shared: keeps the first and last characters asked for and replaces the rest with "*". Returns the masked string.',
    keywords: ['obfuscate', 'mask', 'redact', 'hide', 'secret', 'token'],
    input: {
      properties: {
        text: { type: 'string', description: 'String to mask.' },
        keepFirst: { type: 'integer', description: 'Characters to keep at the start.', minimum: 0, maximum: 100_000, default: 4 },
        keepLast: { type: 'integer', description: 'Characters to keep at the end.', minimum: 0, maximum: 100_000, default: 4 },
        keepSpaces: { type: 'boolean', description: 'Leave spaces as they are.', default: true },
      },
      required: ['text'],
    },
    run: ({ text, keepFirst, keepLast, keepSpaces }: { text: string; keepFirst: number; keepLast: number; keepSpaces: boolean }) =>
      obfuscateString(text, { keepFirst, keepLast, keepSpace: keepSpaces }),
  },
];
