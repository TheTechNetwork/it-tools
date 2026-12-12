import type { McpTool } from '@/mcp/mcp.types';
import { formatXml, isValidXML } from './xml-formatter.service';

export const mcpTools: McpTool[] = [
  {
    name: 'format_xml',
    title: 'Format XML',
    description: 'Pretty-print an XML document with consistent indentation. Fails on mismatched tags or other syntax errors.',
    keywords: ['xml', 'format', 'prettify', 'indent', 'beautify'],
    input: {
      properties: {
        xml: { type: 'string', description: 'XML text.' },
        indent: { type: 'integer', description: 'Spaces per indentation level.', minimum: 0, maximum: 8, default: 2 },
        collapseContent: { type: 'boolean', description: 'Keep text-only elements on one line.', default: true },
      },
      required: ['xml'],
    },
    run: ({ xml, indent, collapseContent }: { xml: string; indent: number; collapseContent: boolean }) => {
      if (xml.trim() === '' || !isValidXML(xml)) {
        throw new Error('The XML is not well-formed.');
      }
      return formatXml(xml, { indentation: ' '.repeat(indent), collapseContent, lineSeparator: '\n' });
    },
  },
];
