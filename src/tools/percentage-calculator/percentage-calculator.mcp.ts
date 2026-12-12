import type { McpTool } from '@/mcp/mcp.types';
import { calculatePercentageChange, calculatePercentageOfNumber, calculateWhatPercentageOf } from './percentage-calculator.service';

const number = (description: string) => ({ type: 'number', description, minimum: -1e15, maximum: 1e15 }) as const;

function defined(result: string, reason: string) {
  if (result === '') {
    throw new Error(reason);
  }
  return result;
}

export const mcpTools: McpTool[] = [
  {
    name: 'percentage_of',
    title: 'Percentage of a number',
    description: 'Compute X percent of a number (e.g. 15% of 80 is 12). Returns the number.',
    keywords: ['percent', 'percentage', 'of', 'math'],
    input: { properties: { percentage: number('The percentage (15 means 15%).'), value: number('The number to take the percentage of.') }, required: ['percentage', 'value'] },
    run: (args: { percentage: number; value: number }) => calculatePercentageOfNumber(args),
  },
  {
    name: 'percentage_ratio',
    title: 'What percentage one number is of another',
    description: 'Compute what percentage a value is of a total (e.g. 12 is 15% of 80). Returns the percentage as a number.',
    keywords: ['percent', 'percentage', 'ratio', 'share', 'math'],
    input: { properties: { value: number('The part.'), total: number('The whole. Must not be zero.') }, required: ['value', 'total'] },
    run: (args: { value: number; total: number }) => defined(calculateWhatPercentageOf(args), 'The total must not be zero.'),
  },
  {
    name: 'percentage_change',
    title: 'Percentage change between two numbers',
    description: 'Compute the percentage increase or decrease from one number to another (e.g. from 80 to 100 is 25; negative for a decrease). Returns the percentage as a number.',
    keywords: ['percent', 'percentage', 'change', 'increase', 'decrease', 'growth', 'math'],
    input: { properties: { from: number('Starting value. Must not be zero.'), to: number('Ending value.') }, required: ['from', 'to'] },
    run: (args: { from: number; to: number }) => defined(calculatePercentageChange(args), 'The starting value must not be zero.'),
  },
];
