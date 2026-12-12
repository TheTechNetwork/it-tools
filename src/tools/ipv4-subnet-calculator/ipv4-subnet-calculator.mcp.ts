import type { McpTool } from '@/mcp/mcp.types';
import { getIPClass } from './ipv4-subnet-calculator.models';
import { getNetworkInfo, getNetworkMaskInBinary } from './ipv4-subnet-calculator.service';

export const mcpTools: McpTool[] = [
  {
    name: 'ipv4_subnet_info',
    title: 'IPv4 subnet calculator',
    description: 'Describe an IPv4 network given in CIDR notation: netmask, wildcard mask, size, first and last usable address, broadcast address and class.',
    keywords: ['ipv4', 'subnet', 'cidr', 'netmask', 'network', 'broadcast'],
    input: { properties: { cidr: { type: 'string', description: 'Address with prefix length or mask, e.g. "192.168.0.1/24".', maxLength: 40 } }, required: ['cidr'] },
    run: ({ cidr }: { cidr: string }) => {
      const network = getNetworkInfo(cidr);
      return {
        network: network.base,
        prefixLength: network.bitmask,
        netmask: network.mask,
        netmaskBinary: getNetworkMaskInBinary({ bitmask: network.bitmask }),
        wildcardMask: network.hostmask,
        size: network.size,
        firstAddress: network.first,
        lastAddress: network.last,
        broadcastAddress: network.broadcast ?? null,
        ipClass: getIPClass({ ip: network.base }) ?? null,
      };
    },
  },
];
