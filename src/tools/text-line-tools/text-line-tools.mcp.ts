import type { LineOperations } from './text-line-tools.service';
import type { McpTool } from '@/mcp/mcp.types';
import { applyLineOperations } from './text-line-tools.service';

const flag = (description: string) => ({ type: 'boolean', description, default: false }) as const;

export const mcpTools: McpTool[] = [
  {
    name: 'transform_lines',
    title: 'Sort, de-duplicate and clean up lines',
    description: 'Apply line-based clean-ups to a text, in this order: trim each line, remove empty lines, remove duplicate lines, sort, reverse, then number the lines. Only the requested steps run. Returns the resulting text.',
    keywords: ['lines', 'sort', 'unique', 'duplicate', 'dedupe', 'trim', 'reverse', 'number', 'shuffle'],
    input: {
      properties: {
        text: { type: 'string', description: 'Text with one item per line.' },
        trim: flag('Trim whitespace at both ends of each line.'),
        removeEmpty: flag('Drop empty lines.'),
        unique: flag('Keep only the first occurrence of each line.'),
        sort: { type: 'string', description: 'Sort order; "shuffle" is a repeatable pseudo-random order.', enum: ['none', 'asc', 'desc', 'shuffle'], default: 'none' },
        reverse: flag('Reverse the order of the lines.'),
        number: flag('Prefix each line with its line number.'),
      },
      required: ['text'],
    },
    run: ({ text, ...operations }: { text: string } & LineOperations) => applyLineOperations(text, operations),
  },
];
