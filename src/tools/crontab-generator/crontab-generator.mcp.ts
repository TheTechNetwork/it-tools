import type { McpTool } from '@/mcp/mcp.types';
import { getCronDescription, isCronValid } from './crontab-generator.service';

export const mcpTools: McpTool[] = [
  {
    name: 'describe_cron',
    title: 'Describe a cron expression',
    description: 'Explain a cron expression in plain English (5 fields, or 6 with a leading seconds field; month and weekday names such as JAN or MON are accepted, @daily-style shortcuts are not). Fails if the expression is invalid.',
    keywords: ['cron', 'crontab', 'schedule', 'explain'],
    input: {
      properties: {
        expression: { type: 'string', description: 'Cron expression, e.g. "*/5 9-17 * * 1-5".', maxLength: 200 },
        use24HourTime: { type: 'boolean', description: 'Use 24-hour times instead of AM/PM.', default: true },
        verbose: { type: 'boolean', description: 'Produce a longer, more explicit description.', default: false },
      },
      required: ['expression'],
    },
    run: ({ expression, use24HourTime, verbose }: { expression: string; use24HourTime: boolean; verbose: boolean }) => {
      if (!isCronValid(expression)) {
        throw new Error('Not a valid cron expression.');
      }
      return getCronDescription(expression, { use24HourTimeFormat: use24HourTime, verbose, throwExceptionOnParseError: true });
    },
  },
];
