import type { McpTool } from '@/mcp/mcp.types';
import { generateRandomMacAddress } from './mac-adress-generator.models';

const separators = { colon: ':', hyphen: '-', dot: '.', none: '' } as const;

export const mcpTools: McpTool[] = [
  {
    name: 'generate_mac_address',
    title: 'Generate MAC addresses',
    description: 'Generate random MAC addresses, optionally starting with a given prefix (such as a vendor OUI). Returns one address per line; the random bytes are lower-case hexadecimal and the prefix is kept as given.',
    keywords: ['mac', 'address', 'ethernet', 'random', 'oui', 'network'],
    input: {
      properties: {
        count: { type: 'integer', description: 'How many addresses to generate.', minimum: 1, maximum: 100, default: 1 },
        prefix: { type: 'string', description: 'Leading bytes to keep fixed, e.g. "64:16:7F". Up to 6 bytes.', maxLength: 17, default: '' },
        separator: { type: 'string', description: 'Character between bytes.', enum: Object.keys(separators), default: 'colon' },
      },
    },
    run: ({ count, prefix, separator }: { count: number; prefix: string; separator: keyof typeof separators }) => {
      if (!/^(?:[0-9a-f]{2}[:.-]?){0,6}$/i.test(prefix)) {
        throw new Error('The prefix must be up to 6 hexadecimal bytes, e.g. "64:16:7F".');
      }
      return Array.from({ length: count }, () => generateRandomMacAddress({ prefix, separator: separators[separator] })).join('\n');
    },
  },
];
