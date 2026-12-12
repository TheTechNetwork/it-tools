import type { McpTool } from '@/mcp/mcp.types';
import { convertXmlToJson } from './xml-to-json.service';

export const mcpTools: McpTool[] = [
  {
    name: 'xml_to_json',
    title: 'Convert XML to JSON',
    description: 'Convert an XML document to pretty-printed JSON. Elements become keys; attributes are under "_attributes" and text content under "_text".',
    keywords: ['xml', 'json', 'convert', 'parse'],
    input: { properties: { xml: { type: 'string', description: 'XML text.' } }, required: ['xml'] },
    run: ({ xml }: { xml: string }) => convertXmlToJson(xml),
  },
];
