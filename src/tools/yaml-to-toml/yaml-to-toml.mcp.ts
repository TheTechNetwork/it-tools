import type { McpTool } from '@/mcp/mcp.types';
import { convertYamlToToml } from './yaml-to-toml.service';

export const mcpTools: McpTool[] = [
  {
    name: 'yaml_to_toml',
    title: 'Convert YAML to TOML',
    description: 'Convert a YAML document to TOML. The top level must be a mapping.',
    keywords: ['yaml', 'toml', 'convert'],
    input: { properties: { yaml: { type: 'string', description: 'YAML text.', maxLength: 20_000 } }, required: ['yaml'] },
    run: ({ yaml }: { yaml: string }) => convertYamlToToml(yaml),
  },
];
