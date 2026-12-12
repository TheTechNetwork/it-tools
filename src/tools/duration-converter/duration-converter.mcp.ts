import type { McpTool } from '@/mcp/mcp.types';
import { convertDuration, DURATION_UNITS, humanizeDuration } from './duration-converter.service';

const units = DURATION_UNITS.map(unit => unit.key);

export const mcpTools: McpTool[] = [
  {
    name: 'convert_duration',
    title: 'Convert a duration',
    description: 'Convert a duration between nanoseconds, microseconds, milliseconds, seconds, minutes, hours, days and weeks. Returns JSON with the converted number and a human-readable breakdown (e.g. "1 day, 2 hours").',
    keywords: ['duration', 'time', 'seconds', 'minutes', 'hours', 'days', 'milliseconds'],
    input: {
      properties: {
        value: { type: 'number', description: 'Duration to convert.', minimum: 0, maximum: 1e18 },
        from: { type: 'string', description: 'Unit of the value.', enum: units },
        to: { type: 'string', description: 'Unit to convert to.', enum: units },
      },
      required: ['value', 'from', 'to'],
    },
    run: ({ value, from, to }: { value: number; from: string; to: string }) =>
      ({ value: convertDuration({ value, from, to }), humanized: humanizeDuration({ value, from }) }),
  },
];
