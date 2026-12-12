import type { McpTool } from '@/mcp/mcp.types';
import { allHttpStatusCodes, searchHttpStatusCodes } from './http-status-codes.service';

export const mcpTools: McpTool[] = [
  {
    name: 'lookup_http_status',
    title: 'Look up HTTP status codes',
    description: 'Look up HTTP status codes by number (e.g. "404") or by words from their name or meaning (e.g. "too many requests"). Returns a JSON array of up to 10 matches with code, name, description and category, best match first.',
    keywords: ['http', 'status', 'code', '404', '500', 'response', 'error'],
    input: { properties: { query: { type: 'string', description: 'Status code or search words.', maxLength: 100 } }, required: ['query'] },
    run: ({ query }: { query: string }) => {
      const exact = allHttpStatusCodes.filter(({ code }) => String(code) === query.trim());
      const matches = exact.length > 0 ? exact : searchHttpStatusCodes(query).slice(0, 10);
      if (matches.length === 0) {
        throw new Error('No HTTP status code matches that query.');
      }
      return matches.map(({ code, name, description, category }) => ({ code, name, description, category }));
    },
  },
];
