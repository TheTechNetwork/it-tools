import type { NumberLanguage } from './shared';
import { splitGroups } from './shared';

// Norwegian Bokmål, current counting (tjueen, not en og tjue), long scale
// (milliard = 10^9, billion = 10^12). "og" joins the hundreds to what follows
// (to hundre og trettifire) and comes before a final part below a hundred
// (ett tusen og en). Hundre and tusen are neuter (ett hundre, ett tusen); the
// scale nouns are masculine and plural in -er (en million, to millioner).

const UNITS = ['null', 'en', 'to', 'tre', 'fire', 'fem', 'seks', 'sju', 'åtte', 'ni', 'ti', 'elleve', 'tolv', 'tretten', 'fjorten', 'femten', 'seksten', 'sytten', 'atten', 'nitten'];
const TENS = ['', '', 'tjue', 'tretti', 'førti', 'femti', 'seksti', 'sytti', 'åtti', 'nitti'];
const SCALES = ['million', 'milliard', 'billion', 'billiard', 'trillion'];

function underHundred(n: number): string {
  if (n < 20) {
    return UNITS[n];
  }
  return `${TENS[Math.floor(n / 10)]}${n % 10 > 0 ? UNITS[n % 10] : ''}`;
}

function underThousand(n: number): string {
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;

  if (hundreds === 0) {
    return underHundred(rest);
  }

  const hundredWords = `${hundreds === 1 ? 'ett' : UNITS[hundreds]} hundre`;
  return rest > 0 ? `${hundredWords} og ${underHundred(rest)}` : hundredWords;
}

function integerToWords(digits: string): string {
  if (digits === '0') {
    return 'null';
  }

  const groups = splitGroups(digits, 3);
  const phrases: string[] = [];

  groups.forEach((count, index) => {
    if (count === 0) {
      return;
    }
    const scale = groups.length - 1 - index;
    if (scale === 0) {
      phrases.push(underThousand(count));
    }
    else if (scale === 1) {
      phrases.push(count === 1 ? 'ett tusen' : `${underThousand(count)} tusen`);
    }
    else {
      const name = SCALES[scale - 2];
      phrases.push(count === 1 ? `en ${name}` : `${underThousand(count)} ${name}er`);
    }
  });

  const units = groups[groups.length - 1];
  if (phrases.length > 1 && units > 0 && units < 100) {
    phrases.splice(-1, 0, 'og');
  }

  return phrases.join(' ');
}

export const norwegian: NumberLanguage = { integerToWords, minus: 'minus', point: 'komma', separator: ' ' };
