import type { McpTool } from '@/mcp/mcp.types';
import { convertJsonToTypescript } from './json-to-typescript.service';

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
    run: ({ json, rootName }: { json: string; rootName: string }) => convertJsonToTypescript(json, { rootName }),
  },
];
