import type { CountryCode, NumberType } from 'libphonenumber-js';
import { isSupportedCountry, parsePhoneNumber } from 'libphonenumber-js/max';
import { booleanToHumanReadable } from '@/utils/boolean';

const typeToLabel: Record<NonNullable<NumberType>, string> = {
  MOBILE: 'Mobile',
  FIXED_LINE: 'Fixed line',
  FIXED_LINE_OR_MOBILE: 'Fixed line or mobile',
  PERSONAL_NUMBER: 'Personal number',
  PREMIUM_RATE: 'Premium rate',
  SHARED_COST: 'Shared cost',
  TOLL_FREE: 'Toll free',
  UAN: 'Universal access number',
  VOICEMAIL: 'Voicemail',
  VOIP: 'VoIP',
  PAGER: 'Pager',
};

export function formatTypeToHumanReadable(type: NumberType): string | undefined {
  if (!type) {
    return undefined;
  }

  return typeToLabel[type];
}

// The browser's own country names: `fallback: 'none'` gives undefined for an
// unknown code instead of echoing it back.
const regionNames = new Intl.DisplayNames(['en'], { type: 'region', fallback: 'none' });

export function getFullCountryName(countryCode: string | undefined) {
  if (!countryCode) {
    return undefined;
  }

  try {
    return regionNames.of(countryCode);
  }
  catch {
    // A code that is not a well-formed region subtag throws a RangeError.
    return undefined;
  }
}

export function getDefaultCountryCode({
  locale = window.navigator.language,
  defaultCode = 'FR',
}: { locale?: string; defaultCode?: CountryCode } = {}): CountryCode {
  const countryCode = locale.split('-')[1]?.toUpperCase();

  if (!countryCode) {
    return defaultCode;
  }

  return isSupportedCountry(countryCode) ? countryCode : defaultCode;
}

export function getPhoneNumberInfo({ phoneNumber, defaultCountryCode }: { phoneNumber: string; defaultCountryCode?: CountryCode }) {
  const parsed = parsePhoneNumber(phoneNumber, defaultCountryCode);

  return {
    countryCode: parsed.country,
    country: getFullCountryName(parsed.country),
    countryCallingCode: parsed.countryCallingCode,
    isValid: parsed.isValid(),
    isPossible: parsed.isPossible(),
    type: formatTypeToHumanReadable(parsed.getType()),
    international: parsed.formatInternational(),
    national: parsed.formatNational(),
    e164: parsed.format('E.164'),
    rfc3966: parsed.format('RFC3966'),
  };
}

export function parsePhoneNumberDetails(args: { phoneNumber: string; defaultCountryCode?: CountryCode }) {
  const info = getPhoneNumberInfo(args);

  return [
    { label: 'Country', value: info.countryCode },
    { label: 'Country', value: info.country },
    { label: 'Country calling code', value: info.countryCallingCode },
    { label: 'Is valid?', value: booleanToHumanReadable(info.isValid) },
    { label: 'Is possible?', value: booleanToHumanReadable(info.isPossible) },
    { label: 'Type', value: info.type },
    { label: 'International format', value: info.international },
    { label: 'National format', value: info.national },
    { label: 'E.164 format', value: info.e164 },
    { label: 'RFC3966 format', value: info.rfc3966 },
  ];
}
