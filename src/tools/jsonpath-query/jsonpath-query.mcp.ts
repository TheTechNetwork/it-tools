import type { McpTool } from '@/mcp/mcp.types';
import { queryJson } from './jsonpath-query.service';

export const mcpTools: McpTool[] = [
  {
    name: 'query_jsonpath',
    title: 'Query JSON with JSONPath',
    description: 'Evaluate a JSONPath expression against a JSON document (JSON5 syntax is accepted). Supports child and recursive descent, wildcards, slices, unions and filters such as $.items[?(@.price < 10)]. Returns a JSON array of the matches.',
    keywords: ['jsonpath', 'json', 'query', 'filter', 'extract', 'select'],
    input: {
      properties: {
        json: { type: 'string', description: 'JSON document to query.' },
        path: { type: 'string', description: 'JSONPath expression, starting with $.', maxLength: 1000 },
      },
      required: ['json', 'path'],
    },
    run: ({ json, path }: { json: string; path: string }) => queryJson({ data: json, query: path }),
  },
];
