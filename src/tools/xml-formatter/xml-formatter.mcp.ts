import type { McpTool } from '@/mcp/mcp.types';
import { MAX_NESTING_DEPTH, MAX_OUTPUT_LENGTH, McpLimitError } from '@/mcp/bounds';
import { formatXml, isValidXML } from './xml-formatter.service';

function skipPast(xml: string, from: number, marker: string): number {
  const end = xml.indexOf(marker, from);
  return end === -1 ? xml.length : end + marker.length;
}

// The formatter indents every tag by its nesting level, so the result grows
// with the square of the depth. This scans the tags of well-formed XML once,
// without formatting it, and throws when the nesting or the indentation the
// result would hold is over the limits.
export function assertFormattedXmlBounded(xml: string, indent: number): void {
  let depth = 0;
  let size = xml.length;
  let index = xml.indexOf('<');

  while (index !== -1 && index < xml.length) {
    let next: number;
    if (xml.startsWith('<!--', index)) {
      next = skipPast(xml, index, '-->');
    }
    else if (xml.startsWith('<![CDATA[', index)) {
      next = skipPast(xml, index, ']]>');
    }
    else if (xml.startsWith('<?', index)) {
      next = skipPast(xml, index, '?>');
    }
    else {
      // Attribute values may hold '>', so skip quoted text.
      let end = index + 1;
      let quote = '';
      while (end < xml.length && (quote !== '' || xml[end] !== '>')) {
        if (quote === '' && (xml[end] === '"' || xml[end] === '\'')) {
          quote = xml[end];
        }
        else if (xml[end] === quote) {
          quote = '';
        }
        end++;
      }
      next = end + 1;
      if (xml[index + 1] === '/') {
        depth--;
      }
      else if (xml[index + 1] !== '!' && xml[end - 1] !== '/') {
        depth++;
        if (depth > MAX_NESTING_DEPTH) {
          throw new McpLimitError(`The XML is nested more than ${MAX_NESTING_DEPTH} levels deep.`);
        }
      }
    }
    // A line break and the indentation of this line.
    size += 1 + indent * Math.max(depth, 0);
    if (size > MAX_OUTPUT_LENGTH) {
      throw new McpLimitError(`The result would be longer than ${MAX_OUTPUT_LENGTH} characters. Use a smaller input.`);
    }
    index = xml.indexOf('<', next);
  }
}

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
      if (xml.trim() === '') {
        throw new Error('The XML is not well-formed.');
      }
      // Before validating: the validation formats the XML as well.
      assertFormattedXmlBounded(xml, indent);
      if (!isValidXML(xml)) {
        throw new Error('The XML is not well-formed.');
      }
      return formatXml(xml, { indentation: ' '.repeat(indent), collapseContent, lineSeparator: '\n' });
    },
  },
];
