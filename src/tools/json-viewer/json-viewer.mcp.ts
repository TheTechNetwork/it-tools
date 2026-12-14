import type { McpTool } from '@/mcp/mcp.types';
import JSON5 from 'json5';
import { assertJsonOutputBounded } from '@/mcp/bounds';
import { sortJsonKeys } from '@/tools/json-sort-keys/json-sort-keys.service';

export const mcpTools: McpTool[] = [
  {
    name: 'format_json',
    title: 'Format JSON',
    description: 'Pretty-print a JSON (or JSON5: comments, trailing commas, unquoted keys) document as standard JSON, optionally sorting object keys. Fails on invalid JSON.',
    keywords: ['json', 'json5', 'format', 'prettify', 'beautify', 'indent', 'pretty print'],
    input: {
      properties: {
        json: { type: 'string', description: 'JSON or JSON5 document.' },
        indent: { type: 'integer', description: 'Spaces of indentation.', minimum: 0, maximum: 8, default: 2 },
        sortKeys: { type: 'boolean', description: 'Sort object keys alphabetically at every depth.', default: false },
      },
      required: ['json'],
    },
    run: ({ json, indent, sortKeys }: { json: string; indent: number; sortKeys: boolean }) => {
      const value = JSON5.parse(json);
      assertJsonOutputBounded(value, { indent });
      return sortKeys ? sortJsonKeys(json, { order: 'asc', indent }) : JSON.stringify(value, null, indent);
    },
  },
];
