import type { McpTool } from '@/mcp/mcp.types';
import { assertJsonOutputBounded } from '@/mcp/bounds';
import { parseYamlForFormat, stringifyYaml } from './yaml-viewer.service';

// Same limit as yaml_to_json: the yaml default (100 per anchor) lets one small
// anchor expand into a very large document.
const MAX_ALIAS_COUNT = 10;

export const mcpTools: McpTool[] = [
  {
    name: 'format_yaml',
    title: 'Format YAML',
    description: 'Reformat a YAML document with consistent indentation, optionally sorting mapping keys. Fails on invalid YAML.',
    keywords: ['yaml', 'format', 'prettify', 'beautify', 'indent', 'sort'],
    input: {
      properties: {
        yaml: { type: 'string', description: 'YAML document.', maxLength: 20_000 },
        indent: { type: 'integer', description: 'Spaces of indentation.', minimum: 1, maximum: 8, default: 2 },
        sortKeys: { type: 'boolean', description: 'Sort mapping keys alphabetically.', default: false },
      },
      required: ['yaml'],
    },
    run: ({ yaml, indent, sortKeys }: { yaml: string; indent: number; sortKeys: boolean }) => {
      const value = parseYamlForFormat(yaml, { maxAliasCount: MAX_ALIAS_COUNT });
      // Nesting and repeated aliases can make the result much longer than the
      // input; the JSON estimate bounds the depth and the size before writing.
      assertJsonOutputBounded(value, { indent });
      return stringifyYaml(value, { sortKeys, indentSize: indent });
    },
  },
];
