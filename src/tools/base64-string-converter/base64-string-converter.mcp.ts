import type { McpTool } from '@/mcp/mcp.types';
import { base64ToString, stringToBase64 } from './base64-string-converter.service';

const urlSafe = { type: 'boolean', description: 'Use the URL-safe alphabet (- and _ instead of + and /, no padding).', default: false } as const;

export const mcpTools: McpTool[] = [
  {
    name: 'base64_encode',
    title: 'Base64 encode text',
    description: 'Encode UTF-8 text as Base64. Returns the Base64 string.',
    keywords: ['base64', 'encode', 'btoa'],
    input: { properties: { text: { type: 'string', description: 'Text to encode.' }, urlSafe }, required: ['text'] },
    run: ({ text, urlSafe }: { text: string; urlSafe: boolean }) => stringToBase64(text, { makeUrlSafe: urlSafe }),
  },
  {
    name: 'base64_decode',
    title: 'Base64 decode to text',
    description: 'Decode a Base64 string to UTF-8 text. Fails on invalid Base64. For binary payloads the text will not be meaningful.',
    keywords: ['base64', 'decode', 'atob'],
    input: { properties: { base64: { type: 'string', description: 'Base64 string to decode.' }, urlSafe }, required: ['base64'] },
    run: ({ base64, urlSafe }: { base64: string; urlSafe: boolean }) => base64ToString(base64, { makeUrlSafe: urlSafe }),
  },
];
