import type { McpTool } from '@/mcp/mcp.types';
import { assertJsonOutputBounded } from '@/mcp/bounds';
import { parseYamlForToml, stringifyAsToml } from './yaml-to-toml.service';

// Same limits as yaml_to_json: the yaml default (100 per anchor) lets one small
// anchor expand into a very large result.
const MAX_ALIAS_COUNT = 10;

export const mcpTools: McpTool[] = [
  {
    name: 'yaml_to_toml',
    title: 'Convert YAML to TOML',
    description: 'Convert a YAML document to TOML. The top level must be a mapping.',
    keywords: ['yaml', 'toml', 'convert'],
    input: { properties: { yaml: { type: 'string', description: 'YAML text.', maxLength: 20_000 } }, required: ['yaml'] },
    run: ({ yaml }: { yaml: string }) => {
      const value = parseYamlForToml(yaml, { maxAliasCount: MAX_ALIAS_COUNT });
      // TOML writes the full dotted path in each nested table's header, so its
      // size, like indented JSON, grows with the square of the depth; the JSON
      // estimate bounds both the depth and the size before stringifying.
      assertJsonOutputBounded(value, { indent: 2 });
      return stringifyAsToml(value);
    },
  },
];
