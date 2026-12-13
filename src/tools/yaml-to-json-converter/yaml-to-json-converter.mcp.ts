import type { McpTool } from '@/mcp/mcp.types';
import { assertJsonOutputBounded } from '@/mcp/bounds';
import { parseYamlDocument, YAML_TO_JSON_INDENT } from './yaml-to-json-converter.service';

// The yaml default (100 per anchor) lets one small anchor expand into a very
// large result.
const MAX_ALIAS_COUNT = 10;

export const mcpTools: McpTool[] = [
  {
    name: 'yaml_to_json',
    title: 'Convert YAML to JSON',
    description: 'Convert a YAML document to pretty-printed JSON. Returns the JSON text. Fails on invalid YAML.',
    keywords: ['yaml', 'json', 'convert'],
    input: { properties: { yaml: { type: 'string', description: 'YAML document.', maxLength: 20_000 } }, required: ['yaml'] },
    run: ({ yaml }: { yaml: string }) => {
      const value = parseYamlDocument(yaml, { maxAliasCount: MAX_ALIAS_COUNT });
      if (!value) {
        return '';
      }
      assertJsonOutputBounded(value, { indent: YAML_TO_JSON_INDENT });
      return JSON.stringify(value, null, YAML_TO_JSON_INDENT);
    },
  },
];
