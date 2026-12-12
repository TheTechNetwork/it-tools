import type { McpTool } from '@/mcp/mcp.types';
import { convertJsonToYaml } from './json-to-yaml-converter.service';

export const mcpTools: McpTool[] = [
  {
    name: 'json_to_yaml',
    title: 'Convert JSON to YAML',
    description: 'Convert a JSON (or JSON5) document to YAML. Returns the YAML text. Fails on invalid JSON.',
    keywords: ['json', 'yaml', 'convert'],
    input: { properties: { json: { type: 'string', description: 'JSON document.' } }, required: ['json'] },
    run: ({ json }: { json: string }) => convertJsonToYaml(json),
  },
];
