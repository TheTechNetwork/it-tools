import type { McpTool } from '@/mcp/mcp.types';
import { decodeUrlString, encodeUrlString } from './url-encoder.service';

export const mcpTools: McpTool[] = [
  {
    name: 'url_encode',
    title: 'URL-encode text',
    description: 'Percent-encode text for use in a URL component (encodeURIComponent). Returns the encoded string.',
    keywords: ['url', 'percent', 'encode', 'uri'],
    input: { properties: { text: { type: 'string', description: 'Text to encode.' } }, required: ['text'] },
    run: ({ text }: { text: string }) => encodeUrlString(text),
  },
  {
    name: 'url_decode',
    title: 'URL-decode text',
    description: 'Decode percent-encoded text (decodeURIComponent). Fails on malformed sequences. To split a URL into parts use parse_url.',
    keywords: ['url', 'percent', 'decode', 'uri'],
    input: { properties: { text: { type: 'string', description: 'Percent-encoded text.' } }, required: ['text'] },
    run: ({ text }: { text: string }) => decodeUrlString(text),
  },
];
