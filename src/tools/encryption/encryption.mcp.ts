import type { CipherAlgorithm } from './encryption.service';
import type { McpTool } from '@/mcp/mcp.types';
import { cipherAlgorithms, decryptText, encryptText } from './encryption.service';

// Each call derives the key with scrypt (N=2^15), which deliberately costs about
// 0.2 s and 32 MB. The cost is fixed: no argument raises it.
export const mcpTools: McpTool[] = [
  {
    name: 'encrypt_text',
    title: 'Encrypt text',
    description: 'Encrypt text with a passphrase (AES-256-GCM or ChaCha20-Poly1305, key derived with scrypt). Returns base64 that only decrypt_text, or the IT-Tools encryption page, can decrypt with the same passphrase. Each call uses a fresh salt and nonce, so the output differs every time.',
    keywords: ['encrypt', 'cipher', 'aes', 'chacha20', 'passphrase', 'secret', 'crypto'],
    input: {
      properties: {
        text: { type: 'string', description: 'Text to encrypt.' },
        secret: { type: 'string', description: 'Passphrase.', maxLength: 1000 },
        algorithm: { type: 'string', description: 'Cipher.', enum: cipherAlgorithms, default: 'AES-GCM' },
      },
      required: ['text', 'secret'],
    },
    run: ({ text, secret, algorithm }: { text: string; secret: string; algorithm: CipherAlgorithm }) => encryptText({ text, secret, algorithm }),
  },
  {
    name: 'decrypt_text',
    title: 'Decrypt text',
    description: 'Decrypt base64 made by encrypt_text or the IT-Tools encryption page; the cipher is read from the data. Fails on a wrong passphrase or altered data.',
    keywords: ['decrypt', 'cipher', 'aes', 'chacha20', 'passphrase', 'secret', 'crypto'],
    input: {
      properties: {
        text: { type: 'string', description: 'Encrypted text (base64).' },
        secret: { type: 'string', description: 'Passphrase.', maxLength: 1000 },
      },
      required: ['text', 'secret'],
    },
    run: ({ text, secret }: { text: string; secret: string }) => decryptText({ text, secret }),
  },
];
