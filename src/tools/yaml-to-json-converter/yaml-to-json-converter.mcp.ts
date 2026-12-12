import type { McpTool } from '@/mcp/mcp.types';
import { convertYamlToJson } from './yaml-to-json-converter.service';

export const mcpTools: McpTool[] = [
  {
    name: 'yaml_to_json',
    title: 'Convert YAML to JSON',
    description: 'Convert a YAML document to pretty-printed JSON. Returns the JSON text. Fails on invalid YAML.',
    keywords: ['yaml', 'json', 'convert'],
    input: { properties: { yaml: { type: 'string', description: 'YAML document.', maxLength: 20_000 } }, required: ['yaml'] },
    run: ({ yaml }: { yaml: string }) => convertYamlToJson(yaml),
  },
];
