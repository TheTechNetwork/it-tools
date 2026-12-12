import type { McpTool } from '@/mcp/mcp.types';
import { generateUlids } from './ulid-generator.service';

export const mcpTools: McpTool[] = [
  {
    name: 'generate_ulid',
    title: 'Generate ULIDs',
    description: 'Generate ULIDs: 26-character, lexicographically sortable identifiers made of a millisecond timestamp and 80 random bits. Returns one per line.',
    keywords: ['ulid', 'id', 'identifier', 'random', 'sortable', 'unique'],
    input: { properties: { count: { type: 'integer', description: 'How many ULIDs to generate.', minimum: 1, maximum: 100, default: 1 } } },
    run: ({ count }: { count: number }) => generateUlids({ amount: count }),
  },
];
