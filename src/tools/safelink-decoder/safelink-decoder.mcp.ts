import type { McpTool } from '@/mcp/mcp.types';
import { decodeSafeLinksURL } from './safelink-decoder.service';

export const mcpTools: McpTool[] = [
  {
    name: 'decode_safelink',
    title: 'Decode an Outlook SafeLinks URL',
    description: 'Extract the original URL from a Microsoft Outlook SafeLinks URL (*.safelinks.protection.outlook.com). Fails for any other URL.',
    keywords: ['safelinks', 'outlook', 'microsoft', 'url', 'decode'],
    input: { properties: { url: { type: 'string', description: 'SafeLinks URL.' } }, required: ['url'] },
    run: ({ url }: { url: string }) => decodeSafeLinksURL(url),
  },
];
