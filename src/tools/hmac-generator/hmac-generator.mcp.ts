import type { AlgoName, Encoding } from './hmac-generator.service';
import type { McpTool } from '@/mcp/mcp.types';
import { algos, computeHmac } from './hmac-generator.service';

const encodings = { hex: 'Hex', base64: 'Base64', base64url: 'Base64url', binary: 'Bin' } as const satisfies Record<string, Encoding>;

export const mcpTools: McpTool[] = [
  {
    name: 'compute_hmac',
    title: 'Compute an HMAC',
    description: 'Compute the HMAC of a UTF-8 message with a UTF-8 secret key. Returns the digest in the chosen encoding.',
    keywords: ['hmac', 'hash', 'signature', 'sha256', 'mac'],
    input: {
      properties: {
        message: { type: 'string', description: 'Message to authenticate.' },
        secret: { type: 'string', description: 'Secret key.', maxLength: 10_000 },
        algorithm: { type: 'string', description: 'Hash function.', enum: Object.keys(algos), default: 'SHA256' },
        encoding: { type: 'string', description: 'Output encoding.', enum: Object.keys(encodings), default: 'hex' },
      },
      required: ['message', 'secret'],
    },
    run: ({ message, secret, algorithm, encoding }: { message: string; secret: string; algorithm: AlgoName; encoding: keyof typeof encodings }) =>
      computeHmac({ plainText: message, secret, hashFunction: algorithm, encoding: encodings[encoding] }),
  },
];
