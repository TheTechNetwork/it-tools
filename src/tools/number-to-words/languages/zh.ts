import type { NumberLanguage } from './shared';

// Simplified Chinese, everyday numerals (not the financial 壹贰叁 forms),
// grouped by 万 (10^4) and 亿 (10^8): above 亿 the count of 亿 is itself read
// as a number (一万亿 = 10^12, 一亿亿 = 10^16). Skipped places read as a single
// 零 (一千零一, 一万零一十); a number starting with ten drops the 一 (十, 十五,
// 十万), and a leading 2 before 千, 万 or 亿 is 两 (两千, 两万).

const DIGITS = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
const PLACES: [number, string][] = [[1000, '千'], [100, '百'], [10, '十'], [1, '']];

// n from 1 to 9999.
function section(n: number): string {
  let words = '';
  let pendingZero = false;

  for (const [place, name] of PLACES) {
    const digit = Math.floor(n / place) % 10;
    if (digit === 0) {
      pendingZero = words !== '';
      continue;
    }
    if (pendingZero) {
      words += '零';
      pendingZero = false;
    }
    words += DIGITS[digit] + name;
  }

  return words;
}

// n below 10^8; `follows` says something was already read before it.
function underYi(n: number, follows: boolean): string {
  const wan = Math.floor(n / 10000);
  const rest = n % 10000;
  let words = '';

  if (wan > 0) {
    words += `${follows && wan < 1000 ? '零' : ''}${section(wan)}万`;
  }
  if (rest > 0) {
    // A gap before the units (an empty 万 place or a missing thousand) reads as 零.
    const gap = wan > 0 ? rest < 1000 : follows;
    words += `${gap ? '零' : ''}${section(rest)}`;
  }

  return words;
}

function spell(digits: string): string {
  if (digits.length <= 8) {
    return underYi(Number(digits), false);
  }
  const rest = Number(digits.slice(-8));
  return `${spell(digits.slice(0, -8))}亿${rest > 0 ? underYi(rest, true) : ''}`;
}

function integerToWords(digits: string): string {
  if (digits === '0') {
    return '零';
  }

  const words = spell(digits);
  if (words.startsWith('一十')) {
    return words.slice(1);
  }
  return /^二[千万亿]/.test(words) ? `两${words.slice(1)}` : words;
}

export const chinese: NumberLanguage = { integerToWords, minus: '负', point: '点', separator: '' };
