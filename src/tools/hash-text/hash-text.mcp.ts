import type { Encoding, HashAlgorithm } from './hash-text.service';
import type { McpTool } from '@/mcp/mcp.types';
import { hashAlgorithms, hashText } from './hash-text.service';

const encodings = { hex: 'Hex', base64: 'Base64', base64url: 'Base64url', binary: 'Bin' } as const satisfies Record<string, Encoding>;

export const mcpTools: McpTool[] = [
  {
    name: 'hash_text',
    title: 'Hash text',
    description: 'Hash UTF-8 text with MD5, SHA1, SHA224, SHA256, SHA384, SHA512, RIPEMD160 or "SHA3" (which is Keccak-512, as in the web tool). Returns the digest in the chosen encoding.',
    keywords: ['hash', 'digest', 'checksum', 'md5', 'sha1', 'sha256', 'sha512', 'keccak', 'ripemd'],
    input: {
      properties: {
        text: { type: 'string', description: 'Text to hash.' },
        algorithm: { type: 'string', description: 'Hash function.', enum: Object.keys(hashAlgorithms), default: 'SHA256' },
        encoding: { type: 'string', description: 'Output encoding.', enum: Object.keys(encodings), default: 'hex' },
      },
      required: ['text'],
    },
    run: ({ text, algorithm, encoding }: { text: string; algorithm: HashAlgorithm; encoding: keyof typeof encodings }) =>
      hashText({ text, algorithm, encoding: encodings[encoding] }),
  },
];
