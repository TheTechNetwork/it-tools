import type { CountryCode } from 'libphonenumber-js';
import type { McpTool } from '@/mcp/mcp.types';
import { getCountries } from 'libphonenumber-js/max';
import { getPhoneNumberInfo } from './phone-parser-and-formatter.service';

export const mcpTools: McpTool[] = [
  {
    name: 'parse_phone_number',
    title: 'Parse and format a phone number',
    description: 'Parse a phone number and return JSON: country, calling code, whether it is valid and possible, the line type, and the international, national, E.164 and RFC 3966 formats. A number without a leading "+" needs defaultCountry.',
    keywords: ['phone', 'telephone', 'number', 'e164', 'country', 'calling code', 'validate'],
    input: {
      properties: {
        phoneNumber: { type: 'string', description: 'Phone number, e.g. "+33 6 12 34 56 78".', maxLength: 100 },
        defaultCountry: { type: 'string', description: 'ISO 3166-1 alpha-2 country used when the number has no "+" prefix.', enum: getCountries() },
      },
      required: ['phoneNumber'],
    },
    run: ({ phoneNumber, defaultCountry }: { phoneNumber: string; defaultCountry?: CountryCode }) =>
      getPhoneNumberInfo({ phoneNumber, defaultCountryCode: defaultCountry }),
  },
];
