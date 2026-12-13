import type { McpTool } from '@/mcp/mcp.types';
import JSON5 from 'json5';
import { jsonDepth, listJsonChanges } from './json-diff.models';

// The diff compares every level with the levels below it, so its cost grows
// with the square of the nesting depth.
const MAX_DEPTH = 100;

function parse(text: string, side: string): unknown {
  let value: unknown;
  try {
    value = JSON5.parse(text);
  }
  catch {
    throw new Error(`The ${side} JSON is not valid.`);
  }
  if (jsonDepth(value) > MAX_DEPTH) {
    throw new Error(`The ${side} JSON is nested more than ${MAX_DEPTH} levels deep.`);
  }
  return value;
}

export const mcpTools: McpTool[] = [
  {
    name: 'diff_json',
    title: 'Compare two JSON documents',
    description: 'Compare two JSON (or JSON5) documents structurally: object key order is ignored, array items are compared by index. Returns JSON: the list of changes, each with its JSONPath, its status (added, removed or updated) and the old and new values. An empty list means the documents are equal.',
    keywords: ['json', 'diff', 'compare', 'difference', 'changes', 'json5'],
    input: {
      properties: {
        left: { type: 'string', description: 'The original JSON document.' },
        right: { type: 'string', description: 'The JSON document to compare with it.' },
      },
      required: ['left', 'right'],
    },
    run: ({ left, right }: { left: string; right: string }) => listJsonChanges(parse(left, 'left'), parse(right, 'right')),
  },
];
