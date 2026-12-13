import type { DateFormatKey } from './date-time-converter.service';
import type { McpTool } from '@/mcp/mcp.types';
import { convertDateTime, dateFormatKeys } from './date-time-converter.service';

export const mcpTools: McpTool[] = [
  {
    name: 'convert_date_time',
    title: 'Convert a date-time between formats',
    description: 'Parse a date-time (ISO 8601, ISO 9075, RFC 3339, RFC 7231, Unix timestamp in seconds, timestamp in milliseconds, UTC string, Mongo ObjectID or Excel serial) and return it in every one of those formats as JSON. The format is detected unless "from" is given; digits only are read as seconds up to 10 digits and as milliseconds up to 13. Formats without an offset use the server time zone (UTC on the remote endpoint).',
    keywords: ['date', 'time', 'timestamp', 'unix', 'epoch', 'iso8601', 'rfc3339', 'excel', 'objectid'],
    input: {
      properties: {
        value: { type: 'string', description: 'Date-time to convert.', maxLength: 100 },
        from: { type: 'string', description: 'Format of the value. Omit to detect it.', enum: dateFormatKeys },
      },
      required: ['value'],
    },
    run: ({ value, from }: { value: string; from?: DateFormatKey }) => convertDateTime({ value: value.trim(), from }),
  },
];
