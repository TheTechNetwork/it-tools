import type { McpTool } from '@/mcp/mcp.types';
import JSON5 from 'json5';
import { convertArrayToCsv } from './json-to-csv.service';

export const mcpTools: McpTool[] = [
  {
    name: 'json_to_csv',
    title: 'Convert JSON to CSV',
    description: 'Convert a JSON array of flat objects (JSON5 syntax is accepted) to CSV. The header row is the union of all keys; missing values are left empty.',
    keywords: ['json', 'csv', 'convert', 'spreadsheet', 'export'],
    input: { properties: { json: { type: 'string', description: 'JSON array of objects.' } }, required: ['json'] },
    run: ({ json }: { json: string }) => {
      const array = JSON5.parse(json);
      if (!Array.isArray(array) || array.some(item => typeof item !== 'object' || item === null)) {
        throw new Error('The JSON must be an array of objects.');
      }
      return convertArrayToCsv({ array });
    },
  },
];
