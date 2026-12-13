import type { McpTool } from '@/mcp/mcp.types';
import JSON5 from 'json5';
import { MAX_NESTING_DEPTH, MAX_OUTPUT_LENGTH, McpLimitError } from '@/mcp/bounds';
import { convertJsonToXml } from './json-to-xml.service';

// js2xml writes the opening and closing tag of a key once per array element,
// so a long key over a long array makes a result far longer than the input.
// This walks the parsed value and adds up the tags (an over-estimate for
// "_attributes" and "_text", which do not become elements), stopping as soon
// as the total passes the output cap.
export function assertXmlOutputBounded(value: unknown, maxLength = MAX_OUTPUT_LENGTH): void {
  let size = 0;
  const stack: [unknown, number][] = [[value, 0]];

  while (stack.length > 0) {
    const [node, depth] = stack.pop()!;
    if (node === null || typeof node !== 'object' || Array.isArray(node)) {
      size += node === null || typeof node === 'object' ? 0 : String(node).length;
      continue;
    }
    if (depth >= MAX_NESTING_DEPTH) {
      throw new McpLimitError(`The JSON is nested more than ${MAX_NESTING_DEPTH} levels deep.`);
    }
    for (const [key, child] of Object.entries(node)) {
      const items = Array.isArray(child) ? child : [child];
      for (const item of items) {
        size += 2 * key.length + 5;
        if (size > maxLength) {
          throw new McpLimitError(`The result would be longer than ${maxLength} characters. Use a smaller input.`);
        }
        stack.push([item, depth + 1]);
      }
    }
  }
}

export const mcpTools: McpTool[] = [
  {
    name: 'json_to_xml',
    title: 'Convert JSON to XML',
    description: 'Convert a JSON object (JSON5 syntax is accepted) to XML. Keys become elements; "_attributes" holds attributes and "_text" holds text content.',
    keywords: ['json', 'xml', 'convert'],
    input: { properties: { json: { type: 'string', description: 'JSON text.' } }, required: ['json'] },
    run: ({ json }: { json: string }) => {
      assertXmlOutputBounded(JSON5.parse(json));
      return convertJsonToXml(json);
    },
  },
];
