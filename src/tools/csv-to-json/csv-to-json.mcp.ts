import type { McpTool } from '@/mcp/mcp.types';
import { MAX_OUTPUT_LENGTH } from '@/mcp/bounds';
import { convertCsvToJson } from './csv-to-json.service';

const delimiters = { comma: ',', semicolon: ';', tab: '\t', pipe: '|' } as const;

export const mcpTools: McpTool[] = [
  {
    name: 'csv_to_json',
    title: 'Convert CSV to JSON',
    description: 'Parse CSV (quoted fields supported) into JSON. With a header row the result is an array of objects keyed by column name; without one, an array of arrays. All values are strings.',
    keywords: ['csv', 'json', 'convert', 'parse', 'spreadsheet'],
    input: {
      properties: {
        csv: { type: 'string', description: 'CSV text.' },
        delimiter: { type: 'string', description: 'Field separator.', enum: Object.keys(delimiters), default: 'comma' },
        header: { type: 'boolean', description: 'Treat the first row as column names.', default: true },
      },
      required: ['csv'],
    },
    run: ({ csv, delimiter, header }: { csv: string; delimiter: keyof typeof delimiters; header: boolean }) =>
      convertCsvToJson(csv, { delimiter: delimiters[delimiter], header, maxOutputLength: MAX_OUTPUT_LENGTH }),
  },
];
