import type { McpTool } from '@/mcp/mcp.types';
import { generateUla } from './ipv6-ula-generator.service';

export const mcpTools: McpTool[] = [
  {
    name: 'generate_ipv6_ula',
    title: 'Generate an IPv6 unique local address prefix',
    description: 'Generate a random IPv6 unique local address (ULA) /48 prefix as described in RFC 4193, derived from a MAC address and the current time. Returns JSON with the prefix and its first and last routable /64 blocks.',
    keywords: ['ipv6', 'ula', 'unique local', 'rfc4193', 'fd00', 'network', 'prefix'],
    input: { properties: { macAddress: { type: 'string', description: 'MAC address of a machine on the network, e.g. "20:37:06:12:34:56".', maxLength: 17 } }, required: ['macAddress'] },
    run: ({ macAddress }: { macAddress: string }) => {
      if (!/^(?:[0-9a-f]{2}[:-]){5}[0-9a-f]{2}$/i.test(macAddress)) {
        throw new Error('Not a valid MAC address; expected six hexadecimal bytes such as "20:37:06:12:34:56".');
      }
      return generateUla({ macAddress });
    },
  },
];
