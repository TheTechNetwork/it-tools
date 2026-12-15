import type { NumberLanguage } from './shared';
import { splitGroups } from './shared';

// German: everything below a million is written as one word
// (zweitausenddreihundertvierundfünfzig); Million and above are separate,
// capitalised nouns on the long scale (Milliarde = 10^9, Billion = 10^12).

const UNITS = ['', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
const TENS = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];

// [singular, plural], for 10^6, 10^9, ... 10^18.
const SCALES = [
  ['Million', 'Millionen'],
  ['Milliarde', 'Milliarden'],
  ['Billion', 'Billionen'],
  ['Billiarde', 'Billiarden'],
  ['Trillion', 'Trillionen'],
];

// `one` is how a trailing 1 is written: "eins" at the end of the number, "ein"
// before "tausend", "eine" before the feminine Million/Milliarde/...
function underThousand(n: number, one: string): string {
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  let words = hundreds > 0 ? `${UNITS[hundreds]}hundert` : '';

  if (rest === 1) {
    words += one;
  }
  else if (rest < 20) {
    words += UNITS[rest];
  }
  else {
    const ones = rest % 10;
    words += `${ones > 0 ? `${UNITS[ones]}und` : ''}${TENS[Math.floor(rest / 10)]}`;
  }

  return words;
}

function underMillion(n: number): string {
  const thousands = Math.floor(n / 1000);
  return `${thousands > 0 ? `${underThousand(thousands, 'ein')}tausend` : ''}${underThousand(n % 1000, 'eins')}`;
}

function integerToWords(digits: string): string {
  if (digits === '0') {
    return 'null';
  }

  const groups = splitGroups(digits, 3);
  const words: string[] = [];

  groups.slice(0, -2).forEach((count, index) => {
    if (count === 0) {
      return;
    }
    const [singular, plural] = SCALES[groups.length - 3 - index];
    words.push(count === 1 ? `eine ${singular}` : `${underThousand(count, 'eine')} ${plural}`);
  });

  const belowMillion = Number(digits.slice(-6));
  if (belowMillion > 0) {
    words.push(underMillion(belowMillion));
  }

  return words.join(' ');
}

export const german: NumberLanguage = { integerToWords, minus: 'minus', point: 'Komma', separator: ' ' };
