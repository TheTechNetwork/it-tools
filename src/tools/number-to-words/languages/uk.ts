import type { NumberLanguage } from './shared';
import { splitGroups } from './shared';

// Ukrainian, short scale (мільярд = 10^9, трильйон = 10^12). Тисяча is
// feminine (одна тисяча, дві тисячі); every scale word takes the form its count
// asks for: 1 тисяча, 2-4 тисячі, 5+ тисяч (and 11-14 тисяч).

const UNITS = ['нуль', 'один', 'два', 'три', 'чотири', 'п\'ять', 'шість', 'сім', 'вісім', 'дев\'ять', 'десять', 'одинадцять', 'дванадцять', 'тринадцять', 'чотирнадцять', 'п\'ятнадцять', 'шістнадцять', 'сімнадцять', 'вісімнадцять', 'дев\'ятнадцять'];
const FEMININE_UNITS: Record<number, string> = { 1: 'одна', 2: 'дві' };
const TENS = ['', '', 'двадцять', 'тридцять', 'сорок', 'п\'ятдесят', 'шістдесят', 'сімдесят', 'вісімдесят', 'дев\'яносто'];
const HUNDREDS = ['', 'сто', 'двісті', 'триста', 'чотириста', 'п\'ятсот', 'шістсот', 'сімсот', 'вісімсот', 'дев\'ятсот'];

// [one, few, many] for 10^3, 10^6, ... 10^18.
const SCALES = [
  ['тисяча', 'тисячі', 'тисяч'],
  ['мільйон', 'мільйони', 'мільйонів'],
  ['мільярд', 'мільярди', 'мільярдів'],
  ['трильйон', 'трильйони', 'трильйонів'],
  ['квадрильйон', 'квадрильйони', 'квадрильйонів'],
  ['квінтильйон', 'квінтильйони', 'квінтильйонів'],
];

function unit(n: number, feminine: boolean): string {
  return (feminine && FEMININE_UNITS[n]) || UNITS[n];
}

function underThousand(n: number, feminine: boolean): string {
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  const words: string[] = [];

  if (hundreds > 0) {
    words.push(HUNDREDS[hundreds]);
  }
  if (rest > 0 && rest < 20) {
    words.push(unit(rest, feminine));
  }
  else if (rest >= 20) {
    words.push(TENS[Math.floor(rest / 10)]);
    if (rest % 10 > 0) {
      words.push(unit(rest % 10, feminine));
    }
  }

  return words.join(' ');
}

function pluralForm(count: number): number {
  const lastTwo = count % 100;
  const last = count % 10;
  if (lastTwo >= 11 && lastTwo <= 14) {
    return 2;
  }
  if (last === 1) {
    return 0;
  }
  return last >= 2 && last <= 4 ? 1 : 2;
}

function integerToWords(digits: string): string {
  if (digits === '0') {
    return 'нуль';
  }

  const groups = splitGroups(digits, 3);
  const words: string[] = [];

  groups.forEach((count, index) => {
    if (count === 0) {
      return;
    }
    const scale = groups.length - 1 - index;
    if (scale === 0) {
      words.push(underThousand(count, false));
      return;
    }
    words.push(`${underThousand(count, scale === 1)} ${SCALES[scale - 1][pluralForm(count)]}`);
  });

  return words.join(' ');
}

export const ukrainian: NumberLanguage = { integerToWords, minus: 'мінус', point: 'кома', separator: ' ' };
