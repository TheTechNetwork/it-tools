import type { NumberLanguage } from './languages/shared';
import { german } from './languages/de';
import { english } from './languages/en';
import { spanish } from './languages/es';
import { french } from './languages/fr';
import { norwegian } from './languages/no';
import { portuguese } from './languages/pt';
import { ukrainian } from './languages/uk';
import { vietnamese } from './languages/vi';
import { chinese } from './languages/zh';

// Keyed by the app's locale codes (no = Norwegian Bokmål, pt = Brazilian
// Portuguese, zh = Simplified Chinese).
const LANGUAGES = {
  en: english,
  de: german,
  es: spanish,
  fr: french,
  no: norwegian,
  pt: portuguese,
  uk: ukrainian,
  vi: vietnamese,
  zh: chinese,
} satisfies Record<string, NumberLanguage>;

export type NumberToWordsLanguage = keyof typeof LANGUAGES;

export const numberToWordsLanguages = Object.keys(LANGUAGES) as NumberToWordsLanguage[];

export function isNumberToWordsLanguage(code: string): code is NumberToWordsLanguage {
  return (numberToWordsLanguages as string[]).includes(code);
}

// Every language counts up to the same limit: below 10^21 (999 quintillion in
// English).
const MAX_INTEGER_DIGITS = 21;

export class NumberToWordsError extends Error {
  constructor(public readonly reason: 'invalid' | 'tooLarge', message: string) {
    super(message);
  }
}

// Convert a number (or numeric string) into words in the given language
// (English by default). Supports negatives and decimals; in every language the
// decimal digits are read out one by one after the language's word for the
// decimal separator (e.g. 3.14 -> "three point one four", "trois virgule un
// quatre", "三点一四").
export function numberToWords(input: number | string, language: NumberToWordsLanguage = 'en'): string {
  const raw = typeof input === 'number' ? input.toString() : input.trim();

  if (raw === '' || !/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(raw)) {
    throw new NumberToWordsError('invalid', 'Please enter a valid number.');
  }

  const { integerToWords, minus, point, separator } = LANGUAGES[language];
  const negative = raw.startsWith('-');
  const unsigned = raw.replace(/^[+-]/, '');
  const [integerPart, decimalPart] = unsigned.split('.');
  const digits = (integerPart || '0').replace(/^0+(?=\d)/, '');

  if (digits.length > MAX_INTEGER_DIGITS) {
    throw new NumberToWordsError('tooLarge', 'Number is too large to convert.');
  }

  const zero = integerToWords('0');
  const words = [integerToWords(digits)];

  if (decimalPart !== undefined && decimalPart.length > 0) {
    words.push(point, ...decimalPart.split('').map(digit => integerToWords(digit)));
  }

  const spelled = words.join(separator);
  return negative && spelled !== zero ? `${minus}${separator}${spelled}` : spelled;
}
