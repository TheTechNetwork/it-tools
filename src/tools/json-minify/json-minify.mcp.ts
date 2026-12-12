import type { McpTool } from '@/mcp/mcp.types';
import { minifyJson } from './json-minify.service';

export const mcpTools: McpTool[] = [
  {
    name: 'minify_json',
    title: 'Minify JSON',
    description: 'Remove all insignificant whitespace from a JSON (or JSON5) document. Returns compact JSON. Fails on invalid JSON.',
    keywords: ['json', 'minify', 'compress', 'compact'],
    input: { properties: { json: { type: 'string', description: 'JSON document.' } }, required: ['json'] },
    run: ({ json }: { json: string }) => minifyJson(json),
  },
];
