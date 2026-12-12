import type { McpTool } from '@/mcp/mcp.types';
import { getBasicAuthHeader } from './basic-auth-generator.service';

export const mcpTools: McpTool[] = [
  {
    name: 'generate_basic_auth_header',
    title: 'Generate a Basic auth header',
    description: 'Build an HTTP Basic authentication header from a username and password. Returns the full header line ("Authorization: Basic ...").',
    keywords: ['basic', 'auth', 'authorization', 'header', 'http'],
    input: {
      properties: {
        username: { type: 'string', description: 'Username.', maxLength: 1000 },
        password: { type: 'string', description: 'Password.', maxLength: 1000 },
      },
      required: ['username', 'password'],
    },
    run: ({ username, password }: { username: string; password: string }) => getBasicAuthHeader({ username, password }),
  },
];
