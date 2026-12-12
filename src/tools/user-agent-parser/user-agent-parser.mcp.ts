import type { McpTool } from '@/mcp/mcp.types';
import { getUserAgentInfo } from './user-agent-parser.service';

export const mcpTools: McpTool[] = [
  {
    name: 'parse_user_agent',
    title: 'Parse a User-Agent string',
    description: 'Parse a browser User-Agent header into its parts. Returns JSON with browser, engine, os, device and cpu; fields that cannot be detected are omitted.',
    keywords: ['user agent', 'user-agent', 'ua', 'browser', 'os', 'device', 'parse'],
    input: { properties: { userAgent: { type: 'string', description: 'The User-Agent string.', maxLength: 2000 } }, required: ['userAgent'] },
    run: ({ userAgent }: { userAgent: string }) => {
      const { browser, engine, os, device, cpu } = getUserAgentInfo(userAgent);
      return { browser, engine, os, device, cpu };
    },
  },
];
