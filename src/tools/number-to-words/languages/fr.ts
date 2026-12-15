import type { NumberLanguage } from './shared';
import { splitGroups } from './shared';

// French (France), traditional spelling: hyphens below a hundred only
// (vingt et un, soixante et onze, quatre-vingt-dix-neuf), long scale
// (milliard = 10^9, billion = 10^12). "vingt" and "cent" take an s when
// multiplied and ending the number (quatre-vingts, deux cents) but not before
// "mille" (quatre-vingt mille, deux cent mille).

const UNITS = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
const TENS = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante'];
const SCALES = ['million', 'milliard', 'billion', 'billiard', 'trillion'];

// `plural` says whether quatre-vingt(s) may take its s (not before "mille").
function underHundred(n: number, plural: boolean): string {
  if (n < 20) {
    return UNITS[n];
  }
  if (n < 70) {
    const ones = n % 10;
    const tens = TENS[Math.floor(n / 10)];
    if (ones === 0) {
      return tens;
    }
    return ones === 1 ? `${tens} et un` : `${tens}-${UNITS[ones]}`;
  }
  if (n < 80) {
    return n === 71 ? 'soixante et onze' : `soixante-${UNITS[n - 60]}`;
  }
  if (n === 80) {
    return plural ? 'quatre-vingts' : 'quatre-vingt';
  }
  return `quatre-vingt-${UNITS[n - 80]}`;
}

function underThousand(n: number, plural: boolean): string {
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;

  if (hundreds === 0) {
    return underHundred(rest, plural);
  }

  const hundredWords = hundreds === 1 ? 'cent' : `${UNITS[hundreds]} cent`;
  if (rest === 0) {
    return hundreds > 1 && plural ? `${hundredWords}s` : hundredWords;
  }
  return `${hundredWords} ${underHundred(rest, plural)}`;
}

function integerToWords(digits: string): string {
  if (digits === '0') {
    return 'zéro';
  }

  const groups = splitGroups(digits, 3);
  const words: string[] = [];

  groups.forEach((count, index) => {
    if (count === 0) {
      return;
    }
    const scale = groups.length - 1 - index;
    if (scale === 0) {
      words.push(underThousand(count, true));
    }
    else if (scale === 1) {
      words.push(count === 1 ? 'mille' : `${underThousand(count, false)} mille`);
    }
    else {
      const name = SCALES[scale - 2];
      words.push(count === 1 ? `un ${name}` : `${underThousand(count, true)} ${name}s`);
    }
  });

  return words.join(' ');
}

export const french: NumberLanguage = { integerToWords, minus: 'moins', point: 'virgule', separator: ' ' };
