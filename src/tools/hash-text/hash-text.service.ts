import { keccak_512, md5, ripemd160, sha1, sha224, sha256, sha384, sha512 } from '@awasm/noble';
import { utf8ToBytes } from '@awasm/noble/utils.js';
import { bytesToHex } from '@noble/hashes/utils.js';

export type Encoding = 'Bin' | 'Hex' | 'Base64' | 'Base64url';

export function convertHexToBin(hex: string) {
  return hex
    .trim()
    .split('')
    .map(byte => Number.parseInt(byte, 16).toString(2).padStart(4, '0'))
    .join('');
}

// Renders a raw digest (as produced by @awasm/noble) in the encoding the UI
// offers, matching what crypto-js produced for the same encodings: lowercase
// hex, standard padded Base64, and URL-safe Base64 without padding.
export function formatBytes(bytes: Uint8Array, encoding: Encoding): string {
  if (encoding === 'Hex') {
    return bytesToHex(bytes);
  }

  if (encoding === 'Bin') {
    return convertHexToBin(bytesToHex(bytes));
  }

  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  const base64 = btoa(binary);

  return encoding === 'Base64url'
    ? base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
    : base64;
}

export const hashAlgorithms = {
  MD5: md5,
  SHA1: sha1,
  SHA256: sha256,
  SHA224: sha224,
  SHA512: sha512,
  SHA384: sha384,
  // crypto-js's "SHA3" was actually Keccak (the pre-NIST padding); keccak_512
  // reproduces the exact output the tool has always shown for the "SHA3" row.
  SHA3: keccak_512,
  RIPEMD160: ripemd160,
} as const;

export type HashAlgorithm = keyof typeof hashAlgorithms;

export function hashText({ text, algorithm, encoding = 'Hex' }: { text: string; algorithm: HashAlgorithm; encoding?: Encoding }): string {
  return formatBytes(hashAlgorithms[algorithm](utf8ToBytes(text)), encoding);
}
