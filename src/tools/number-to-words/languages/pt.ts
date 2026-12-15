import type { NumberLanguage } from './shared';
import { splitGroups } from './shared';

// Brazilian Portuguese, short scale (bilhão = 10^9). Within a group the parts
// are joined with "e" (duzentos e trinta e quatro); between groups "e" only
// comes before the last group when that group is below a hundred or a round
// hundred (mil e um, mil e duzentos, but mil duzentos e trinta e quatro).

const UNITS = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
const TENS = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
const HUNDREDS = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];

// [singular, plural] for 10^6 ... 10^18.
const SCALES = [
  ['milhão', 'milhões'],
  ['bilhão', 'bilhões'],
  ['trilhão', 'trilhões'],
  ['quatrilhão', 'quatrilhões'],
  ['quintilhão', 'quintilhões'],
];

function underThousand(n: number): string {
  if (n === 100) {
    return 'cem';
  }

  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  const parts: string[] = [];

  if (hundreds > 0) {
    parts.push(HUNDREDS[hundreds]);
  }
  if (rest > 0 && rest < 20) {
    parts.push(UNITS[rest]);
  }
  else if (rest >= 20) {
    parts.push(TENS[Math.floor(rest / 10)]);
    if (rest % 10 > 0) {
      parts.push(UNITS[rest % 10]);
    }
  }

  return parts.join(' e ');
}

function integerToWords(digits: string): string {
  if (digits === '0') {
    return 'zero';
  }

  const groups = splitGroups(digits, 3);
  const phrases: string[] = [];
  let lastCount = 0;

  groups.forEach((count, index) => {
    if (count === 0) {
      return;
    }
    const scale = groups.length - 1 - index;
    lastCount = count;
    if (scale === 0) {
      phrases.push(underThousand(count));
    }
    else if (scale === 1) {
      phrases.push(count === 1 ? 'mil' : `${underThousand(count)} mil`);
    }
    else {
      const [singular, plural] = SCALES[scale - 2];
      phrases.push(count === 1 ? `um ${singular}` : `${underThousand(count)} ${plural}`);
    }
  });

  if (phrases.length > 1 && (lastCount < 100 || lastCount % 100 === 0)) {
    phrases.splice(-1, 0, 'e');
  }

  return phrases.join(' ');
}

export const portuguese: NumberLanguage = { integerToWords, minus: 'menos', point: 'vírgula', separator: ' ' };
