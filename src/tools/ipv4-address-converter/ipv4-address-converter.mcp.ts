import type { McpTool } from '@/mcp/mcp.types';
import { convertBase } from '../integer-base-converter/integer-base-converter.model';
import { ipv4ToInt, ipv4ToIpv6, isValidIpv4 } from './ipv4-address-converter.service';

export const mcpTools: McpTool[] = [
  {
    name: 'convert_ipv4',
    title: 'Convert an IPv4 address',
    description: 'Convert a dotted IPv4 address to its other notations. Returns JSON with the decimal, hexadecimal and binary values and the IPv4-mapped IPv6 address (full and short).',
    keywords: ['ipv4', 'ip', 'decimal', 'hex', 'binary', 'ipv6', 'mapped'],
    input: { properties: { ip: { type: 'string', description: 'IPv4 address, e.g. "192.168.1.1".', maxLength: 15 } }, required: ['ip'] },
    run: ({ ip }: { ip: string }) => {
      if (!isValidIpv4({ ip })) {
        throw new Error('Not a valid IPv4 address.');
      }
      const decimal = ipv4ToInt({ ip });
      return {
        decimal,
        hexadecimal: convertBase({ fromBase: 10, toBase: 16, value: String(decimal) }).toUpperCase(),
        binary: convertBase({ fromBase: 10, toBase: 2, value: String(decimal) }),
        ipv6: ipv4ToIpv6({ ip }),
        ipv6Short: ipv4ToIpv6({ ip, prefix: '::ffff:' }),
      };
    },
  },
];
