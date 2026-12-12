import type { McpTool } from '@/mcp/mcp.types';
import { convertTomlToYaml } from './toml-to-yaml.service';

export const mcpTools: McpTool[] = [
  {
    name: 'toml_to_yaml',
    title: 'Convert TOML to YAML',
    description: 'Convert a TOML document to YAML.',
    keywords: ['toml', 'yaml', 'convert'],
    input: { properties: { toml: { type: 'string', description: 'TOML text.' } }, required: ['toml'] },
    run: ({ toml }: { toml: string }) => convertTomlToYaml(toml),
  },
];
