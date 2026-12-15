import type { NumberLanguage } from './shared';
import { splitGroups } from './shared';

// Vietnamese. Groups of three digits (nghìn, triệu, tỷ); above a tỷ the count
// of tỷ is itself read as a number (một nghìn tỷ, một tỷ tỷ). A group that
// follows another is read in full, zeros included (một nghìn không trăm linh
// một). After a ten: 1 is "mốt" and 5 is "lăm" (hai mươi mốt, mười lăm).

const DIGITS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
const SCALES = ['', 'nghìn', 'triệu'];

// `full`: the group follows another one, so its hundreds and a zero ten are
// read out even when they are zero.
function group(n: number, full: boolean): string {
  const hundreds = Math.floor(n / 100);
  const tens = Math.floor(n / 10) % 10;
  const ones = n % 10;
  const words: string[] = [];

  const withHundreds = full || hundreds > 0;
  if (withHundreds) {
    words.push(`${DIGITS[hundreds]} trăm`);
  }

  if (tens === 0) {
    if (ones > 0) {
      words.push(withHundreds ? `linh ${DIGITS[ones]}` : DIGITS[ones]);
    }
  }
  else {
    words.push(tens === 1 ? 'mười' : `${DIGITS[tens]} mươi`);
    if (ones === 5) {
      words.push('lăm');
    }
    else if (ones === 1 && tens > 1) {
      words.push('mốt');
    }
    else if (ones > 0) {
      words.push(DIGITS[ones]);
    }
  }

  return words.join(' ');
}

function underBillion(digits: string, leading: boolean): string {
  const groups = splitGroups(digits, 3);
  const words: string[] = [];

  groups.forEach((count, index) => {
    if (count === 0) {
      return;
    }
    const scale = SCALES[groups.length - 1 - index];
    const spoken = group(count, !leading || words.length > 0);
    words.push(scale ? `${spoken} ${scale}` : spoken);
  });

  return words.join(' ');
}

function integerToWords(digits: string): string {
  if (digits === '0') {
    return 'không';
  }
  if (digits.length <= 9) {
    return underBillion(digits, true);
  }

  const billions = integerToWords(digits.slice(0, -9));
  const rest = digits.slice(-9);
  return Number(rest) > 0 ? `${billions} tỷ ${underBillion(rest, false)}` : `${billions} tỷ`;
}

export const vietnamese: NumberLanguage = { integerToWords, minus: 'âm', point: 'phẩy', separator: ' ' };
