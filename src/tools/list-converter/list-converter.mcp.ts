import type { McpTool } from '@/mcp/mcp.types';
import { convert } from './list-converter.models';

const text = (description: string) => ({ type: 'string', description, maxLength: 100, default: '' }) as const;
const flag = (description: string) => ({ type: 'boolean', description, default: false }) as const;

interface Arguments {
  list: string;
  separator: string;
  trimItems: boolean;
  lowerCase: boolean;
  removeDuplicates: boolean;
  reverse: boolean;
  sort: 'none' | 'asc' | 'desc';
  keepLineBreaks: boolean;
  itemPrefix: string;
  itemSuffix: string;
  listPrefix: string;
  listSuffix: string;
}

export const mcpTools: McpTool[] = [
  {
    name: 'convert_list',
    title: 'Convert a list of lines',
    description: 'Turn a list with one item per line into delimited text, e.g. lines into a comma-separated or quoted, bracketed list. Optionally trims, lower-cases, de-duplicates, sorts or reverses the items and wraps each item and the whole list.',
    keywords: ['list', 'lines', 'join', 'csv', 'comma', 'quote', 'array', 'sort', 'unique'],
    input: {
      properties: {
        list: { type: 'string', description: 'Items, one per line.' },
        separator: { type: 'string', description: 'Text placed between items.', maxLength: 100, default: ', ' },
        trimItems: { type: 'boolean', description: 'Trim whitespace around each item and drop empty items.', default: true },
        lowerCase: flag('Lower-case every item.'),
        removeDuplicates: flag('Keep only the first occurrence of each item.'),
        reverse: flag('Reverse the order of the items.'),
        sort: { type: 'string', description: 'Sort the items alphabetically.', enum: ['none', 'asc', 'desc'], default: 'none' },
        keepLineBreaks: flag('Keep each item on its own line in the output.'),
        itemPrefix: text('Text added before each item (e.g. a quote).'),
        itemSuffix: text('Text added after each item.'),
        listPrefix: text('Text added before the whole list (e.g. "[").'),
        listSuffix: text('Text added after the whole list (e.g. "]").'),
      },
      required: ['list'],
    },
    run: ({ list, reverse, sort, ...options }: Arguments) =>
      convert(list, { ...options, reverseList: reverse, sortList: sort === 'none' ? null : sort }),
  },
];
