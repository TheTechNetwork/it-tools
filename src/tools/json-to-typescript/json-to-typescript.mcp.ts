import type { McpTool } from '@/mcp/mcp.types';
import JSON5 from 'json5';
import { assertJsonOutputBounded, McpLimitError } from '@/mcp/bounds';
import { convertJsonToTypescript } from './json-to-typescript.service';

// Naming the interfaces costs about the cube of the number of objects when
// many of them get the same name (800 objects took 0.66 s; 500 about 0.05 s).
const MAX_OBJECTS = 500;

export function countJsonObjects(value: unknown): number {
  let count = 0;
  const stack: unknown[] = [value];
  while (stack.length > 0) {
    const node = stack.pop();
    if (node !== null && typeof node === 'object') {
      if (!Array.isArray(node)) {
        count++;
      }
      for (const child of Object.values(node)) {
        stack.push(child);
      }
    }
  }
  return count;
}

export const mcpTools: McpTool[] = [
  {
    name: 'json_to_typescript',
    title: 'Generate TypeScript interfaces from JSON',
    description: 'Infer TypeScript interfaces from a sample JSON object or array (JSON5 syntax is accepted). Nested objects become their own interfaces. Returns the TypeScript source.',
    keywords: ['json', 'typescript', 'interface', 'types', 'generate', 'ts'],
    input: {
      properties: {
        json: { type: 'string', description: 'Sample JSON object or array.' },
        rootName: { type: 'string', description: 'Name of the top-level interface.', maxLength: 100, default: 'RootObject' },
      },
      required: ['json'],
    },
    run: ({ json, rootName }: { json: string; rootName: string }) => {
      const value = JSON5.parse(json);
      // Checks the nesting depth; the generated source is shorter than the JSON.
      assertJsonOutputBounded(value, { indent: 0 });
      if (countJsonObjects(value) > MAX_OBJECTS) {
        throw new McpLimitError(`The JSON holds more than ${MAX_OBJECTS} objects.`);
      }
      return convertJsonToTypescript(json, { rootName });
    },
  },
];
