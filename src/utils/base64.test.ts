import { afterEach, describe, expect, it, vi } from 'vitest';
import { base64Codec, base64ToText, isValidBase64, removePotentialDataAndMimePrefix, textToBase64 } from './base64';

describe('base64 utils', () => {
  describe('textToBase64', () => {
    it('should convert string into base64', () => {
      expect(textToBase64('')).to.eql('');
      expect(textToBase64('a')).to.eql('YQ==');
      expect(textToBase64('lorem ipsum')).to.eql('bG9yZW0gaXBzdW0=');
      expect(textToBase64('-1')).to.eql('LTE=');
      expect(textToBase64('<<<????????>>>', { makeUrlSafe: false })).to.eql('PDw8Pz8/Pz8/Pz8+Pj4=');
    });
    it('should convert string into url safe base64', () => {
      expect(textToBase64('', { makeUrlSafe: true })).to.eql('');
      expect(textToBase64('a', { makeUrlSafe: true })).to.eql('YQ');
      expect(textToBase64('lorem ipsum', { makeUrlSafe: true })).to.eql('bG9yZW0gaXBzdW0');
      expect(textToBase64('<<<????????>>>', { makeUrlSafe: true })).to.eql('PDw8Pz8_Pz8_Pz8-Pj4');
    });
  });

  describe('base64ToText', () => {
    it('should convert base64 into text', () => {
      expect(base64ToText('')).to.eql('');
      expect(base64ToText('YQ==', { makeUrlSafe: false })).to.eql('a');
      expect(base64ToText('bG9yZW0gaXBzdW0=')).to.eql('lorem ipsum');
      expect(base64ToText('data:text/plain;base64,bG9yZW0gaXBzdW0=')).to.eql('lorem ipsum');
      expect(base64ToText('LTE=')).to.eql('-1');
    });

    it('should convert url safe base64 into text', () => {
      expect(base64ToText('', { makeUrlSafe: true })).to.eql('');
      expect(base64ToText('YQ', { makeUrlSafe: true })).to.eql('a');
      expect(base64ToText('bG9yZW0gaXBzdW0', { makeUrlSafe: true })).to.eql('lorem ipsum');
      expect(base64ToText('data:text/plain;base64,bG9yZW0gaXBzdW0', { makeUrlSafe: true })).to.eql('lorem ipsum');
      expect(base64ToText('LTE', { makeUrlSafe: true })).to.eql('-1');
      expect(base64ToText('PDw8Pz8_Pz8_Pz8-Pj4', { makeUrlSafe: true })).to.eql('<<<????????>>>');
    });

    it('should throw for incorrect base64 string', () => {
      expect(() => base64ToText('a')).to.throw('Incorrect base64 string');
      // should not really be false because trimming of space is now implied
      // expect(() => base64ToText(' ')).to.throw('Incorrect base64 string');
      expect(() => base64ToText('é')).to.throw('Incorrect base64 string');
      // missing final '='
      expect(() => base64ToText('bG9yZW0gaXBzdW0')).to.throw('Incorrect base64 string');
    });

    it('throws when the string passes validation but the underlying decode fails', () => {
      const decodeSpy = vi.spyOn(base64Codec, 'decode').mockImplementation(() => {
        throw new Error('decode failure');
      });

      // 'YQ==' is a valid base64 string, so validation passes and the failure
      // surfaces from the base64Codec.decode() catch block instead.
      expect(() => base64ToText('YQ==')).to.throw('Incorrect base64 string');
      expect(decodeSpy).toHaveBeenCalled();
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });
  });

  describe('base64Codec', () => {
    it('round-trips utf-8 text', () => {
      for (const text of ['', 'a', 'lorem ipsum', 'héllo wörld', '日本語', '😀 emoji']) {
        expect(base64Codec.decode(base64Codec.encode(text))).to.eql(text);
      }
      expect(base64Codec.encode('😀')).to.eql('8J+YgA==');
    });

    it('decodes leniently: url-safe alphabet, whitespace and missing padding', () => {
      expect(base64Codec.decode('PDw8Pz8_Pz8_Pz8-Pj4')).to.eql('<<<????????>>>');
      expect(base64Codec.decode('PDw8 Pz8/\nPz8/Pz8+Pj4=')).to.eql('<<<????????>>>');
      expect(base64Codec.decode('YQ')).to.eql('a');
    });

    it('converts between bytes and base64', () => {
      const bytes = new Uint8Array([0, 1, 254, 255, 62, 63]);
      expect(base64Codec.fromBytes(bytes)).to.eql('AAH+/z4/');
      expect([...base64Codec.toBytes('AAH-_z4_')]).to.eql([...bytes]);
      // larger than one 0x8000 chunk
      const big = new Uint8Array(0x8000 * 2 + 3).map((_, i) => i % 256);
      expect([...base64Codec.toBytes(base64Codec.fromBytes(big))]).to.eql([...big]);
    });

    it('throws on a dangling single character', () => {
      expect(() => base64Codec.toBytes('a')).to.throw();
    });
  });

  describe('isValidBase64', () => {
    it('should return true for correct base64 string', () => {
      expect(isValidBase64('')).to.eql(true);
      expect(isValidBase64('bG9yZW0gaXBzdW0=')).to.eql(true);
      expect(isValidBase64('LTE=')).to.eql(true);
      expect(isValidBase64('YQ==')).to.eql(true);
      expect(isValidBase64('data:text/plain;base64,YQ==')).to.eql(true);
    });

    it('should return false for incorrect base64 string', () => {
      expect(isValidBase64('a')).to.eql(false);
      expect(isValidBase64('é')).to.eql(false);
      expect(isValidBase64('data:text/plain;notbase64,YQ==')).to.eql(false);
      // missing final '='
      expect(isValidBase64('bG9yZW0gaXBzdW0')).to.eql(false);
    });

    it('should return true for untrimmed correct base64 string', () => {
      expect(isValidBase64('bG9yZW0gaXBzdW0= ')).to.eql(true);
      expect(isValidBase64(' LTE=')).to.eql(true);
      expect(isValidBase64(' YQ== ')).to.eql(true);
      expect(isValidBase64(' ')).to.eql(true);
    });
  });

  describe('removePotentialDataAndMimePrefix', () => {
    it('should remove data prefix of string', () => {
      expect(removePotentialDataAndMimePrefix('')).to.eql('');
      expect(removePotentialDataAndMimePrefix('lorem ipsum')).to.eql('lorem ipsum');
      expect(removePotentialDataAndMimePrefix('bG9yZW0gaXBzdW0=')).to.eql('bG9yZW0gaXBzdW0=');
      expect(removePotentialDataAndMimePrefix('data:image/jpeg;base64,lorem')).to.eql('lorem');
      expect(removePotentialDataAndMimePrefix('data:image/jpeg;notbase64,lorem')).to.eql(
        'data:image/jpeg;notbase64,lorem',
      );
      expect(removePotentialDataAndMimePrefix('data:unknownmime;base64,lorem')).to.eql('lorem');
    });
  });
});
