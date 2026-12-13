import { ValidationErrorsIBAN } from 'ibantools';
import { describe, expect, it } from 'vitest';
import { getFriendlyErrors, normalizeIban, parseIban } from './iban-validator-and-parser.service';

describe('iban-validator-and-parser', () => {
  describe('getFriendlyErrors', () => {
    it('maps error codes to friendly messages', () => {
      expect(getFriendlyErrors([ValidationErrorsIBAN.NoIBANProvided])).toEqual(['No IBAN provided']);
      expect(getFriendlyErrors([ValidationErrorsIBAN.WrongIBANChecksum])).toEqual(['Wrong IBAN checksum']);
      expect(getFriendlyErrors([ValidationErrorsIBAN.QRIBANNotAllowed])).toEqual(['QR-IBAN not allowed']);
    });

    it('maps multiple error codes and preserves their order', () => {
      expect(
        getFriendlyErrors([
          ValidationErrorsIBAN.NoIBANCountry,
          ValidationErrorsIBAN.WrongBBANLength,
          ValidationErrorsIBAN.WrongBBANFormat,
          ValidationErrorsIBAN.ChecksumNotNumber,
          ValidationErrorsIBAN.WrongAccountBankBranchChecksum,
        ]),
      ).toEqual([
        'No IBAN country',
        'Wrong BBAN length',
        'Wrong BBAN format',
        'Checksum is not a number',
        'Wrong account bank branch checksum',
      ]);
    });

    it('filters out unknown error codes', () => {
      expect(getFriendlyErrors([999 as ValidationErrorsIBAN])).toEqual([]);
    });

    it('returns an empty array for no errors', () => {
      expect(getFriendlyErrors([])).toEqual([]);
    });
  });

  describe('parseIban', () => {
    it('normalizes spaces, dashes and case', () => {
      expect(normalizeIban(' fr76 3000-6000 0112 ')).toBe('FR763000600001' + '12');
    });

    it('parses a valid IBAN', () => {
      expect(parseIban('fr76 3000 6000 0112 3456 7890 189')).toEqual({
        iban: 'FR7630006000011234567890189',
        isValid: true,
        errors: [],
        isQrIban: false,
        countryCode: 'FR',
        bban: '30006000011234567890189',
        friendlyFormat: 'FR76 3000 6000 0112 3456 7890 189',
      });
    });

    it('reports why an IBAN is invalid', () => {
      expect(parseIban('DE89370400440532013001')).toMatchObject({ isValid: false, errors: ['Wrong IBAN checksum'] });
      expect(parseIban('')).toMatchObject({ isValid: false, errors: ['No IBAN provided'] });
    });

    it('recognises a QR-IBAN', () => {
      expect(parseIban('CH44 3199 9123 0008 8901 2')).toMatchObject({ isValid: true, isQrIban: true, countryCode: 'CH' });
    });
  });
});
