import { extractIBAN, friendlyFormatIBAN, isQRIBAN, validateIBAN, ValidationErrorsIBAN } from 'ibantools';

const ibanErrorToMessage = {
  [ValidationErrorsIBAN.NoIBANProvided]: 'No IBAN provided',
  [ValidationErrorsIBAN.NoIBANCountry]: 'No IBAN country',
  [ValidationErrorsIBAN.WrongBBANLength]: 'Wrong BBAN length',
  [ValidationErrorsIBAN.WrongBBANFormat]: 'Wrong BBAN format',
  [ValidationErrorsIBAN.ChecksumNotNumber]: 'Checksum is not a number',
  [ValidationErrorsIBAN.WrongIBANChecksum]: 'Wrong IBAN checksum',
  [ValidationErrorsIBAN.WrongAccountBankBranchChecksum]: 'Wrong account bank branch checksum',
  [ValidationErrorsIBAN.QRIBANNotAllowed]: 'QR-IBAN not allowed',
};

export function getFriendlyErrors(errorCodes: ValidationErrorsIBAN[]) {
  return errorCodes.map(errorCode => ibanErrorToMessage[errorCode]).filter(Boolean);
}

export function normalizeIban(rawIban: string) {
  return rawIban.toUpperCase().replace(/\s/g, '').replace(/-/g, '');
}

export function parseIban(rawIban: string) {
  const iban = normalizeIban(rawIban);
  const { valid, errorCodes } = validateIBAN(iban);
  const { countryCode, bban } = extractIBAN(iban);

  return {
    iban,
    isValid: valid,
    errors: getFriendlyErrors(errorCodes),
    isQrIban: isQRIBAN(iban),
    countryCode,
    bban,
    friendlyFormat: friendlyFormatIBAN(iban),
  };
}
