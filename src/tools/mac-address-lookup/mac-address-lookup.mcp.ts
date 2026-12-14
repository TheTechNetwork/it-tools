import type { OuiData } from './mac-address-lookup.service';
import type { McpTool } from '@/mcp/mcp.types';
import { getVendorValue, loadOuiData, lookupMacAddressVendor } from './mac-address-lookup.service';

// The page fetches the 4 MB vendor database as a static asset on first use; the
// local MCP server has it bundled and makes no network requests.
async function loadDatabase(): Promise<OuiData> {
  if (import.meta.env.SSR) {
    return (await import('oui-data')).default as OuiData;
  }
  return loadOuiData();
}

export const mcpTools: McpTool[] = [
  {
    name: 'lookup_mac_vendor',
    title: 'Look up a MAC address vendor',
    description: 'Find the manufacturer of a network device from its MAC address, using the IEEE OUI registry (the first three bytes). Accepts colons, hyphens, dots or no separators. Returns the company and its registered address; both are null when the prefix is not registered.',
    keywords: ['mac', 'address', 'vendor', 'manufacturer', 'oui', 'ieee', 'network'],
    input: {
      properties: {
        address: { type: 'string', description: 'MAC address or its first three bytes, e.g. "20:37:06:12:34:56".', maxLength: 100 },
      },
      required: ['address'],
    },
    run: async ({ address }: { address: string }) => {
      const prefix = getVendorValue(address);
      if (!/^[0-9A-F]{6}$/.test(prefix)) {
        throw new Error('Not a MAC address: expected at least 6 hexadecimal digits, optionally separated by ":", "-" or ".".');
      }
      // The registry entry is the company name, then its postal address.
      const [vendor, ...addressLines] = (lookupMacAddressVendor(await loadDatabase(), address) ?? '').split('\n');
      return { prefix: prefix.replace(/(..)(?!$)/g, '$1:'), vendor: vendor || null, address: addressLines.join(', ') || null };
    },
  },
];
