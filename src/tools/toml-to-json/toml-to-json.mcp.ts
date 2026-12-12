import type { McpTool } from '@/mcp/mcp.types';
import { convertTomlToJson } from './toml-to-json.service';

export const mcpTools: McpTool[] = [
  {
    name: 'toml_to_json',
    title: 'Convert TOML to JSON',
    description: 'Convert a TOML document to pretty-printed JSON.',
    keywords: ['toml', 'json', 'convert'],
    input: { properties: { toml: { type: 'string', description: 'TOML text.' } }, required: ['toml'] },
    run: ({ toml }: { toml: string }) => convertTomlToJson(toml),
  },
];
