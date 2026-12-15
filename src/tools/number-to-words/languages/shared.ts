// How one language writes numbers. The service parses the input, checks its
// size and handles the sign and the decimal part; a language only spells out a
// non-negative integer and names the words around it.
export interface NumberLanguage {
  // Spells out a non-negative integer given as decimal digits, without leading
  // zeros ("0" for zero) and at most 21 digits long.
  integerToWords: (digits: string) => string;
  // Word put before a negative number, e.g. "minus".
  minus: string;
  // Word put between the integer part and the decimal digits, e.g. "point".
  point: string;
  // What separates words: a space, or nothing for Chinese.
  separator: string;
}

// Splits decimal digits into groups of `size` digits, most significant first:
// splitGroups('1234567', 3) -> [1, 234, 567].
export function splitGroups(digits: string, size: number): number[] {
  const groups: number[] = [];
  for (let end = digits.length; end > 0; end -= size) {
    groups.unshift(Number(digits.slice(Math.max(0, end - size), end)));
  }
  return groups;
}
