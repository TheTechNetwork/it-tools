import type { McpTool } from '@/mcp/mcp.types';
import { convertBase } from './integer-base-converter.model';

const base = (description: string) => ({ type: 'integer', description, minimum: 2, maximum: 64 }) as const;

export const mcpTools: McpTool[] = [
  {
    name: 'convert_number_base',
    title: 'Convert an integer between bases',
    description: 'Convert a non-negative integer of any size from one base (2-64) to another, e.g. decimal to hex or binary. Digits are 0-9, a-z, A-Z, + and / in that order, so bases up to 36 are lower-case.',
    keywords: ['base', 'radix', 'binary', 'hex', 'hexadecimal', 'octal', 'decimal'],
    input: {
      properties: {
        value: { type: 'string', description: 'The number, written in the source base.', maxLength: 1024 },
        fromBase: base('Base the value is written in.'),
        toBase: base('Base to convert to.'),
      },
      required: ['value', 'fromBase', 'toBase'],
    },
    run: (args: { value: string; fromBase: number; toBase: number }) => {
      if (args.value === '') {
        throw new Error('The value is empty.');
      }
      return convertBase(args);
    },
  },
];
