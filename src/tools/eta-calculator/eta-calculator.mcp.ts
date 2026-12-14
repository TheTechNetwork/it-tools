import type { McpTool } from '@/mcp/mcp.types';
import { computeEta, formatMsDuration } from './eta-calculator.service';

const UNIT_MS = {
  milliseconds: 1,
  seconds: 1000,
  minutes: 60_000,
  hours: 3_600_000,
  days: 86_400_000,
} as const;

export const mcpTools: McpTool[] = [
  {
    name: 'calculate_eta',
    title: 'Calculate an ETA',
    description: 'Work out how long it takes to consume an amount at a fixed rate (for example 186 items at 3 items every 5 minutes), and when it ends if it started at a given time. Returns JSON with the duration in words, in milliseconds, and the end as ISO 8601.',
    keywords: ['eta', 'estimate', 'time', 'remaining', 'rate', 'duration', 'progress'],
    input: {
      properties: {
        amount: { type: 'number', description: 'Total amount to consume.', minimum: 1e-6, maximum: 1e12 },
        rateAmount: { type: 'number', description: 'Amount consumed in each time span.', minimum: 1e-6, maximum: 1e12 },
        timeSpan: { type: 'number', description: 'Length of the time span.', minimum: 1e-6, maximum: 1e6 },
        unit: { type: 'string', description: 'Unit of the time span.', enum: Object.keys(UNIT_MS), default: 'minutes' },
        startedAt: { type: 'string', description: 'When consumption started, ISO 8601. Defaults to now.', maxLength: 50 },
      },
      required: ['amount', 'rateAmount', 'timeSpan'],
    },
    run: ({ amount, rateAmount, timeSpan, unit, startedAt }: { amount: number; rateAmount: number; timeSpan: number; unit: keyof typeof UNIT_MS; startedAt?: string }) => {
      const start = startedAt === undefined ? Date.now() : new Date(startedAt);
      if (Number.isNaN(start.valueOf())) {
        throw new TypeError('startedAt is not a valid ISO 8601 date-time.');
      }
      const { durationMs, endAt } = computeEta({ unitCount: amount, unitsPerTimeSpan: rateAmount, timeSpanMs: timeSpan * UNIT_MS[unit], startedAt: start });
      if (Number.isNaN(endAt.valueOf())) {
        throw new TypeError('The end is too far in the future to represent as a date.');
      }
      return JSON.stringify({ duration: formatMsDuration(durationMs), durationMs: Math.round(durationMs), endsAt: endAt.toISOString() }, null, 2);
    },
  },
];
