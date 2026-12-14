import type { McpTool } from '@/mcp/mcp.types';
import { assertJsonOutputBounded } from '@/mcp/bounds';
import { parseXml } from './xml-to-json.service';

export const mcpTools: McpTool[] = [
  {
    name: 'xml_to_json',
    title: 'Convert XML to JSON',
    description: 'Convert an XML document to pretty-printed JSON. Elements become keys; attributes are under "_attributes" and text content under "_text".',
    keywords: ['xml', 'json', 'convert', 'parse'],
    input: { properties: { xml: { type: 'string', description: 'XML text.' } }, required: ['xml'] },
    run: ({ xml }: { xml: string }) => {
      const value = parseXml(xml);
      // Pretty-printing deep nesting writes indentation that grows with the
      // square of the depth, so check the parsed tree before building it.
      assertJsonOutputBounded(value, { indent: 2 });
      return JSON.stringify(value, null, 2);
    },
  },
];
