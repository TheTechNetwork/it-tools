import type { NumberLanguage } from './shared';
import { splitGroups } from './shared';

// Spanish, long scale: mil millones = 10^9, un billón = 10^12, un trillón = 10^18.

const UNITS = [
  '',
  'uno',
  'dos',
  'tres',
  'cuatro',
  'cinco',
  'seis',
  'siete',
  'ocho',
  'nueve',
  'diez',
  'once',
  'doce',
  'trece',
  'catorce',
  'quince',
  'dieciséis',
  'diecisiete',
  'dieciocho',
  'diecinueve',
  'veinte',
  'veintiuno',
  'veintidós',
  'veintitrés',
  'veinticuatro',
  'veinticinco',
  'veintiséis',
  'veintisiete',
  'veintiocho',
  'veintinueve',
];
const TENS = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
const HUNDREDS = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];

// [singular, plural] for 10^6, 10^12, 10^18.
const SCALES = [
  ['millón', 'millones'],
  ['billón', 'billones'],
  ['trillón', 'trillones'],
];

function underThousand(n: number): string {
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  const words: string[] = [];

  if (hundreds > 0) {
    words.push(hundreds === 1 && rest === 0 ? 'cien' : HUNDREDS[hundreds]);
  }
  if (rest > 0 && rest < 30) {
    words.push(UNITS[rest]);
  }
  else if (rest >= 30) {
    const ones = rest % 10;
    words.push(ones > 0 ? `${TENS[Math.floor(rest / 10)]} y ${UNITS[ones]}` : TENS[Math.floor(rest / 10)]);
  }

  return words.join(' ');
}

// "uno" shortens to "un" before a noun: veintiún mil, treinta y un millones.
function apocope(words: string): string {
  if (words.endsWith('veintiuno')) {
    return `${words.slice(0, -'veintiuno'.length)}veintiún`;
  }
  return words.endsWith('uno') ? words.slice(0, -1) : words;
}

function underMillion(n: number): string {
  const thousands = Math.floor(n / 1000);
  const words: string[] = [];

  if (thousands === 1) {
    words.push('mil');
  }
  else if (thousands > 1) {
    words.push(`${apocope(underThousand(thousands))} mil`);
  }
  if (n % 1000 > 0) {
    words.push(underThousand(n % 1000));
  }

  return words.join(' ');
}

function integerToWords(digits: string): string {
  if (digits === '0') {
    return 'cero';
  }

  // Groups of six digits: each scale word counts up to 999 999 of the one below.
  const groups = splitGroups(digits, 6);
  const words: string[] = [];

  groups.forEach((count, index) => {
    if (count === 0) {
      return;
    }
    const scale = groups.length - 2 - index;
    if (scale < 0) {
      words.push(underMillion(count));
      return;
    }
    const [singular, plural] = SCALES[scale];
    words.push(count === 1 ? `un ${singular}` : `${apocope(underMillion(count))} ${plural}`);
  });

  return words.join(' ');
}

export const spanish: NumberLanguage = { integerToWords, minus: 'menos', point: 'coma', separator: ' ' };
