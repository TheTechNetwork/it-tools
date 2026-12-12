import type { McpTool } from '@/mcp/mcp.types';
import { getUrlSearchParamsEntries, parseUrl } from './url-parser.service';

export const mcpTools: McpTool[] = [
  {
    name: 'parse_url',
    title: 'Parse a URL',
    description: 'Split an absolute URL into protocol, username, password, hostname, port, path, query parameters and fragment. Does not fetch the URL.',
    keywords: ['url', 'parse', 'query', 'hostname', 'params'],
    input: { properties: { url: { type: 'string', description: 'Absolute URL, e.g. https://example.com/a?b=1.', maxLength: 10_000 } }, required: ['url'] },
    run: ({ url: rawUrl }: { url: string }) => {
      const url = parseUrl(rawUrl);
      return {
        protocol: url.protocol,
        username: url.username,
        password: url.password,
        hostname: url.hostname,
        port: url.port,
        path: url.pathname,
        search: url.search,
        searchParams: getUrlSearchParamsEntries(url).map(([key, value]) => ({ key, value })),
        hash: url.hash,
      };
    },
  },
];
