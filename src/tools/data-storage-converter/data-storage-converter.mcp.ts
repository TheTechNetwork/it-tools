import type { McpTool } from '@/mcp/mcp.types';
import { convertDataSize, DATA_UNITS } from './data-storage-converter.service';

const units = DATA_UNITS.map(unit => unit.key);

export const mcpTools: McpTool[] = [
  {
    name: 'convert_data_size',
    title: 'Convert a data size',
    description: 'Convert a data size between bits, bytes and their decimal (kB, MB, GB, ...) and binary (KiB, MiB, GiB, ...) multiples. Returns the number.',
    keywords: ['bytes', 'bits', 'megabyte', 'gigabyte', 'mebibyte', 'storage', 'size'],
    input: {
      properties: {
        value: { type: 'number', description: 'Size to convert.', minimum: 0, maximum: 1e30 },
        from: { type: 'string', description: 'Unit of the value.', enum: units },
        to: { type: 'string', description: 'Unit to convert to.', enum: units },
      },
      required: ['value', 'from', 'to'],
    },
    run: (args: { value: number; from: string; to: string }) => String(convertDataSize(args)),
  },
];
