import type { McpTool } from '@/mcp/mcp.types';
import { convertJsonToToml } from './json-to-toml.service';

export const mcpTools: McpTool[] = [
  {
    name: 'json_to_toml',
    title: 'Convert JSON to TOML',
    description: 'Convert a JSON document (JSON5 syntax is accepted) to TOML. The top level must be an object.',
    keywords: ['json', 'toml', 'convert'],
    input: { properties: { json: { type: 'string', description: 'JSON text.' } }, required: ['json'] },
    run: ({ json }: { json: string }) => convertJsonToToml(json),
  },
];
