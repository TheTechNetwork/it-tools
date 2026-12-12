import type { McpTool } from '@/mcp/mcp.types';
import { convertJsonToXml } from './json-to-xml.service';

export const mcpTools: McpTool[] = [
  {
    name: 'json_to_xml',
    title: 'Convert JSON to XML',
    description: 'Convert a JSON object (JSON5 syntax is accepted) to XML. Keys become elements; "_attributes" holds attributes and "_text" holds text content.',
    keywords: ['json', 'xml', 'convert'],
    input: { properties: { json: { type: 'string', description: 'JSON text.' } }, required: ['json'] },
    run: ({ json }: { json: string }) => convertJsonToXml(json),
  },
];
