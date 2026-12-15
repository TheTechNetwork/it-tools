import type { NumberLanguage } from './shared';
import { splitGroups } from './shared';

// English, short scale, no "and" (one hundred one), hyphenated tens
// (forty-two).

const ONES = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
];

const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

// Short-scale group names, indexed by group (each group is 3 digits).
const SCALES = ['', 'thousand', 'million', 'billion', 'trillion', 'quadrillion', 'quintillion'];

function threeDigitsToWords(n: number): string {
  const parts: string[] = [];
  const hundreds = Math.floor(n / 100);
  const remainder = n % 100;

  if (hundreds > 0) {
    parts.push(`${ONES[hundreds]} hundred`);
  }

  if (remainder > 0) {
    if (remainder < 20) {
      parts.push(ONES[remainder]);
    }
    else {
      const tens = Math.floor(remainder / 10);
      const ones = remainder % 10;
      parts.push(ones > 0 ? `${TENS[tens]}-${ONES[ones]}` : TENS[tens]);
    }
  }

  return parts.join(' ');
}

function integerToWords(digits: string): string {
  if (digits === '0') {
    return 'zero';
  }

  const groups = splitGroups(digits, 3);
  const words: string[] = [];
  groups.forEach((group, index) => {
    if (group === 0) {
      return;
    }
    const scale = SCALES[groups.length - 1 - index];
    words.push(scale ? `${threeDigitsToWords(group)} ${scale}` : threeDigitsToWords(group));
  });

  return words.join(' ');
}

export const english: NumberLanguage = { integerToWords, minus: 'minus', point: 'point', separator: ' ' };
