import type { McpTool } from '@/mcp/mcp.types';
import JSON5 from 'json5';
import { assertJsonOutputBounded } from '@/mcp/bounds';
import { sortJsonKeys } from './json-sort-keys.service';

export const mcpTools: McpTool[] = [
  {
    name: 'sort_json_keys',
    title: 'Sort JSON keys',
    description: 'Sort the object keys of a JSON (or JSON5) document alphabetically at every depth; array order is kept. Returns pretty-printed JSON.',
    keywords: ['json', 'sort', 'keys', 'order'],
    input: {
      properties: {
        json: { type: 'string', description: 'JSON document.' },
        order: { type: 'string', description: 'Sort direction.', enum: ['asc', 'desc'], default: 'asc' },
        indent: { type: 'integer', description: 'Spaces of indentation.', minimum: 0, maximum: 8, default: 2 },
      },
      required: ['json'],
    },
    run: ({ json, order, indent }: { json: string; order: 'asc' | 'desc'; indent: number }) => {
      assertJsonOutputBounded(JSON5.parse(json), { indent });
      return sortJsonKeys(json, { order, indent });
    },
  },
];
