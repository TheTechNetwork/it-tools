import { describe, expect, it } from 'vitest';
import { convertHexToBin, formatBytes, hashAlgorithms, hashText } from './hash-text.service';

describe('hash text', () => {
  describe('convertHexToBin', () => {
    it('convert hex to bin', () => {
      expect(convertHexToBin('')).toEqual('');
      expect(convertHexToBin('FF')).toEqual('11111111');
      expect(convertHexToBin('F'.repeat(200))).toEqual('1111'.repeat(200));
      expect(convertHexToBin('2123006AD00F694CE120')).toEqual(
        '00100001001000110000000001101010110100000000111101101001010011001110000100100000',
      );
    });
  });

  describe('hashText', () => {
    // Published test vectors for the message "abc" (Keccak-512 for "SHA3").
    it.each([
      ['MD5', '900150983cd24fb0d6963f7d28e17f72'],
      ['SHA1', 'a9993e364706816aba3e25717850c26c9cd0d89d'],
      ['SHA224', '23097d223405d8228642a477bda255b32aadbce4bda0b3f7e36c9da7'],
      ['SHA256', 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'],
      ['SHA384', 'cb00753f45a35e8bb5a03d699ac65007272c32ab0eded1631a8b605a43ff5bed8086072ba1e7cc2358baeca134c825a7'],
      ['SHA512', 'ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f'],
      ['SHA3', '18587dc2ea106b9a1563e32b3312421ca164c7f1f07bc922a9c83d77cea3a1e5d0c69910739025372dc14ac9642629379540c17e2a65b19d77aa511a9d00bb96'],
      ['RIPEMD160', '8eb208f7e05d987a9b044a8e98c6b087f15a0bfc'],
    ] as const)('%s', (algorithm, digest) => {
      expect(hashText({ text: 'abc', algorithm })).toBe(digest);
    });

    it('covers every algorithm the tool lists', () => {
      expect(Object.keys(hashAlgorithms)).toEqual(['MD5', 'SHA1', 'SHA256', 'SHA224', 'SHA512', 'SHA384', 'SHA3', 'RIPEMD160']);
    });

    it('hashes the UTF-8 bytes of the text', () => {
      expect(hashText({ text: 'héllo', algorithm: 'MD5' })).toBe('be50e8478cf24ff3595bc7307fb91b50');
    });

    it('formats the digest in the chosen encoding', () => {
      expect(hashText({ text: 'abc', algorithm: 'MD5', encoding: 'Base64' })).toBe('kAFQmDzST7DWlj99KOF/cg==');
      expect(hashText({ text: 'abc', algorithm: 'MD5', encoding: 'Base64url' })).toBe('kAFQmDzST7DWlj99KOF_cg');
      expect(hashText({ text: 'abc', algorithm: 'MD5', encoding: 'Bin' })).toBe(convertHexToBin('900150983cd24fb0d6963f7d28e17f72'));
      expect(formatBytes(new Uint8Array([251, 255]), 'Base64url')).toBe('-_8');
    });
  });
});
