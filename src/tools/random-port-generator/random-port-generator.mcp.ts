import type { McpTool } from '@/mcp/mcp.types';
import { generatePort } from './random-port-generator.service';

export const mcpTools: McpTool[] = [
  {
    name: 'generate_random_port',
    title: 'Generate a random port number',
    description: 'Pick a random TCP/UDP port number outside the well-known range (between 1024 and 65535). Returns the number.',
    keywords: ['port', 'random', 'tcp', 'udp', 'network'],
    input: { properties: {} },
    run: () => String(generatePort()),
  },
];
