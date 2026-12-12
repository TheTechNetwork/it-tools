import type { McpTool } from '@/mcp/mcp.types';
import { createToken } from './token-generator.service';

export const mcpTools: McpTool[] = [
  {
    name: 'generate_token',
    title: 'Generate a random token',
    description: 'Generate a random string from the chosen character sets using the cryptographic random generator. Returns the token. At least one character set must be enabled.',
    keywords: ['token', 'password', 'random', 'secret', 'string'],
    input: {
      properties: {
        length: { type: 'integer', description: 'Token length.', minimum: 1, maximum: 512, default: 64 },
        uppercase: { type: 'boolean', description: 'Include A-Z.', default: true },
        lowercase: { type: 'boolean', description: 'Include a-z.', default: true },
        numbers: { type: 'boolean', description: 'Include 0-9.', default: true },
        symbols: { type: 'boolean', description: 'Include punctuation symbols.', default: false },
      },
    },
    run: ({ length, uppercase, lowercase, numbers, symbols }: { length: number; uppercase: boolean; lowercase: boolean; numbers: boolean; symbols: boolean }) => {
      if (!uppercase && !lowercase && !numbers && !symbols) {
        throw new Error('Enable at least one character set.');
      }
      return createToken({ length, withUppercase: uppercase, withLowercase: lowercase, withNumbers: numbers, withSymbols: symbols });
    },
  },
];
