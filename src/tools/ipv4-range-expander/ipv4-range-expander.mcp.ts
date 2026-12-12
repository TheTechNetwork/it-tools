import type { McpTool } from '@/mcp/mcp.types';
import { isValidIpv4 } from '../ipv4-address-converter/ipv4-address-converter.service';
import { calculateCidr } from './ipv4-range-expander.service';

const address = (description: string) => ({ type: 'string', description, maxLength: 15 }) as const;

export const mcpTools: McpTool[] = [
  {
    name: 'ipv4_range_to_cidr',
    title: 'Expand an IPv4 range to a CIDR block',
    description: 'Find the smallest CIDR block that contains a range of IPv4 addresses. Returns JSON with the block (newCidr), its first and last address and its size.',
    keywords: ['ipv4', 'range', 'cidr', 'subnet', 'network'],
    input: { properties: { startIp: address('First address of the range.'), endIp: address('Last address of the range.') }, required: ['startIp', 'endIp'] },
    run: ({ startIp, endIp }: { startIp: string; endIp: string }) => {
      if (!isValidIpv4({ ip: startIp }) || !isValidIpv4({ ip: endIp })) {
        throw new Error('Both addresses must be valid IPv4 addresses.');
      }
      const result = calculateCidr({ startIp, endIp });
      if (!result) {
        throw new Error('The end address must be greater than the start address.');
      }
      return result;
    },
  },
];
