import type { NumberToWordsLanguage } from './number-to-words.service';
import { describe, expect, it } from 'vitest';
import { isNumberToWordsLanguage, numberToWords, NumberToWordsError, numberToWordsLanguages } from './number-to-words.service';

describe('number-to-words', () => {
  it('converts single digits and zero', () => {
    expect(numberToWords(0)).toBe('zero');
    expect(numberToWords(7)).toBe('seven');
  });

  it('converts the teens and tens', () => {
    expect(numberToWords(13)).toBe('thirteen');
    expect(numberToWords(20)).toBe('twenty');
    expect(numberToWords(42)).toBe('forty-two');
  });

  it('converts hundreds', () => {
    expect(numberToWords(100)).toBe('one hundred');
    expect(numberToWords(215)).toBe('two hundred fifteen');
  });

  it('converts thousands, millions and billions', () => {
    expect(numberToWords(1000)).toBe('one thousand');
    expect(numberToWords(1234)).toBe('one thousand two hundred thirty-four');
    expect(numberToWords(1000000)).toBe('one million');
    expect(numberToWords(1000000000)).toBe('one billion');
  });

  it('skips empty groups correctly', () => {
    expect(numberToWords(1000001)).toBe('one million one');
    expect(numberToWords(2000005)).toBe('two million five');
  });

  it('handles negatives', () => {
    expect(numberToWords(-45)).toBe('minus forty-five');
    expect(numberToWords('-0')).toBe('zero');
  });

  it('reads decimals digit by digit', () => {
    expect(numberToWords('3.14')).toBe('three point one four');
    expect(numberToWords('0.5')).toBe('zero point five');
  });

  it('accepts numeric strings with leading zeros', () => {
    expect(numberToWords('007')).toBe('seven');
  });

  it('throws on invalid input', () => {
    expect(() => numberToWords('abc')).toThrow('Please enter a valid number.');
    expect(() => numberToWords('')).toThrow('Please enter a valid number.');
    expect(() => numberToWords('   ')).toThrow('Please enter a valid number.');
    expect(() => numberToWords('1.2.3')).toThrow('Please enter a valid number.');
  });

  it('accepts a leading plus sign and a bare fractional value', () => {
    expect(numberToWords('+42')).toBe('forty-two');
    expect(numberToWords('.5')).toBe('zero point five');
  });

  it('reads out large short-scale groups up to quintillion', () => {
    expect(numberToWords('1000000000000')).toBe('one trillion');
    expect(numberToWords('1000000000000000')).toBe('one quadrillion');
    expect(numberToWords('1000000000000000000')).toBe('one quintillion');
  });

  it('throws when the number exceeds the supported short-scale range', () => {
    // 22 digits => 8 three-digit groups, one beyond quintillion.
    expect(() => numberToWords('1000000000000000000000')).toThrow('Number is too large to convert.');
  });
});

// Expected words come from each language's grammar references (Duden, RAE,
// Académie française, the Brazilian norm, Ukrainian правопис, Språkrådet,
// Vietnamese and Chinese school readings), not from this implementation. For
// es, fr, pt and uk they also match an independent implementation (n2words
// 6.4.0) on several thousand numbers.
const cases: Record<Exclude<NumberToWordsLanguage, 'en'>, [string, string][]> = {
  de: [
    ['0', 'null'],
    ['1', 'eins'],
    ['11', 'elf'],
    ['16', 'sechzehn'],
    ['80', 'achtzig'],
    ['17', 'siebzehn'],
    ['21', 'einundzwanzig'],
    ['71', 'einundsiebzig'],
    ['99', 'neunundneunzig'],
    ['101', 'einhunderteins'],
    ['1001', 'eintausendeins'],
    ['21000', 'einundzwanzigtausend'],
    ['101000', 'einhunderteintausend'],
    ['1000000', 'eine Million'],
    ['2000000', 'zwei Millionen'],
    ['101000000', 'einhunderteine Millionen'],
    ['1234567', 'eine Million zweihundertvierunddreißigtausendfünfhundertsiebenundsechzig'],
    ['1000000001', 'eine Milliarde eins'],
    ['2000000000000', 'zwei Billionen'],
    ['1000000000000000000', 'eine Trillion'],
  ],
  es: [
    ['0', 'cero'],
    ['16', 'dieciséis'],
    ['30', 'treinta'],
    ['21', 'veintiuno'],
    ['22', 'veintidós'],
    ['71', 'setenta y uno'],
    ['100', 'cien'],
    ['101', 'ciento uno'],
    ['500', 'quinientos'],
    ['1000', 'mil'],
    ['1001', 'mil uno'],
    ['21000', 'veintiún mil'],
    ['101000', 'ciento un mil'],
    ['1000000', 'un millón'],
    ['21000000', 'veintiún millones'],
    ['1234567', 'un millón doscientos treinta y cuatro mil quinientos sesenta y siete'],
    ['1000000000', 'mil millones'],
    ['2000000000', 'dos mil millones'],
    ['1000000000000', 'un billón'],
    ['1000000000000000000', 'un trillón'],
  ],
  fr: [
    ['0', 'zéro'],
    ['16', 'seize'],
    ['60', 'soixante'],
    ['70', 'soixante-dix'],
    ['17', 'dix-sept'],
    ['21', 'vingt et un'],
    ['71', 'soixante et onze'],
    ['72', 'soixante-douze'],
    ['80', 'quatre-vingts'],
    ['81', 'quatre-vingt-un'],
    ['91', 'quatre-vingt-onze'],
    ['99', 'quatre-vingt-dix-neuf'],
    ['101', 'cent un'],
    ['200', 'deux cents'],
    ['201', 'deux cent un'],
    ['1000', 'mille'],
    ['1001', 'mille un'],
    ['2000', 'deux mille'],
    ['21000', 'vingt et un mille'],
    ['80000', 'quatre-vingt mille'],
    ['200000', 'deux cent mille'],
    ['80000000', 'quatre-vingts millions'],
    ['1234567', 'un million deux cent trente-quatre mille cinq cent soixante-sept'],
    ['1000000000', 'un milliard'],
    ['1000000000000', 'un billion'],
  ],
  no: [
    ['0', 'null'],
    ['7', 'sju'],
    ['17', 'sytten'],
    ['80', 'åtti'],
    ['21', 'tjueen'],
    ['71', 'syttien'],
    ['100', 'ett hundre'],
    ['101', 'ett hundre og en'],
    ['234', 'to hundre og trettifire'],
    ['1000', 'ett tusen'],
    ['1001', 'ett tusen og en'],
    ['1100', 'ett tusen ett hundre'],
    ['21000', 'tjueen tusen'],
    ['1000000', 'en million'],
    ['2000000', 'to millioner'],
    ['1000001', 'en million og en'],
    ['1234567', 'en million to hundre og trettifire tusen fem hundre og sekstisju'],
    ['2000000000', 'to milliarder'],
    ['1000000000000', 'en billion'],
    ['1000000000000000000', 'en trillion'],
  ],
  pt: [
    ['0', 'zero'],
    ['16', 'dezesseis'],
    ['80', 'oitenta'],
    ['17', 'dezessete'],
    ['21', 'vinte e um'],
    ['100', 'cem'],
    ['101', 'cento e um'],
    ['200', 'duzentos'],
    ['1001', 'mil e um'],
    ['1100', 'mil e cem'],
    ['1234', 'mil duzentos e trinta e quatro'],
    ['2000', 'dois mil'],
    ['21000', 'vinte e um mil'],
    ['1000000', 'um milhão'],
    ['1000001', 'um milhão e um'],
    ['2000000', 'dois milhões'],
    ['1234567', 'um milhão duzentos e trinta e quatro mil quinhentos e sessenta e sete'],
    ['1000000000', 'um bilhão'],
    ['1000000000000', 'um trilhão'],
  ],
  uk: [
    ['0', 'нуль'],
    ['11', 'одинадцять'],
    ['40', 'сорок'],
    ['21', 'двадцять один'],
    ['99', 'дев\'яносто дев\'ять'],
    ['200', 'двісті'],
    ['1000', 'одна тисяча'],
    ['2000', 'дві тисячі'],
    ['5000', 'п\'ять тисяч'],
    ['11000', 'одинадцять тисяч'],
    ['21000', 'двадцять одна тисяча'],
    ['22000', 'двадцять дві тисячі'],
    ['1000000', 'один мільйон'],
    ['2000000', 'два мільйони'],
    ['5000000', 'п\'ять мільйонів'],
    ['1234567', 'один мільйон двісті тридцять чотири тисячі п\'ятсот шістдесят сім'],
    ['2000000000', 'два мільярди'],
    ['1000000000000', 'один трильйон'],
  ],
  vi: [
    ['0', 'không'],
    ['7', 'bảy'],
    ['100', 'một trăm'],
    ['10', 'mười'],
    ['11', 'mười một'],
    ['15', 'mười lăm'],
    ['21', 'hai mươi mốt'],
    ['25', 'hai mươi lăm'],
    ['71', 'bảy mươi mốt'],
    ['101', 'một trăm linh một'],
    ['105', 'một trăm linh năm'],
    ['1001', 'một nghìn không trăm linh một'],
    ['2010', 'hai nghìn không trăm mười'],
    ['21000', 'hai mươi mốt nghìn'],
    ['1000000', 'một triệu'],
    ['1234567', 'một triệu hai trăm ba mươi bốn nghìn năm trăm sáu mươi bảy'],
    ['1000000000', 'một tỷ'],
    ['1000000001', 'một tỷ không trăm linh một'],
    ['1000000000000', 'một nghìn tỷ'],
    ['1000000000000000000', 'một tỷ tỷ'],
  ],
  zh: [
    ['0', '零'],
    ['10', '十'],
    ['11', '十一'],
    ['21', '二十一'],
    ['101', '一百零一'],
    ['110', '一百一十'],
    ['200', '二百'],
    ['1001', '一千零一'],
    ['2000', '两千'],
    ['10010', '一万零一十'],
    ['20000', '两万'],
    ['100000', '十万'],
    ['606010', '六十万六千零一十'],
    ['3600600', '三百六十万零六百'],
    ['1234567', '一百二十三万四千五百六十七'],
    ['100000001', '一亿零一'],
    ['101000000', '一亿零一百万'],
    ['1000000000', '十亿'],
    ['1000000000000', '一万亿'],
    ['10000000000000000', '一亿亿'],
  ],
};

describe('number-to-words in other languages', () => {
  it.each(Object.entries(cases).flatMap(([language, pairs]) => pairs.map(([number, words]) => [language, number, words])))(
    '%s: %s -> %s',
    (language, number, words) => {
      expect(numberToWords(number, language as NumberToWordsLanguage)).toBe(words);
    },
  );

  it('reads negatives and decimal digits one by one in every language', () => {
    expect(numberToWords('-3.14', 'de')).toBe('minus drei Komma eins vier');
    expect(numberToWords('-3.14', 'es')).toBe('menos tres coma uno cuatro');
    expect(numberToWords('-3.14', 'fr')).toBe('moins trois virgule un quatre');
    expect(numberToWords('-3.14', 'no')).toBe('minus tre komma en fire');
    expect(numberToWords('-3.14', 'pt')).toBe('menos três vírgula um quatro');
    expect(numberToWords('-3.14', 'uk')).toBe('мінус три кома один чотири');
    expect(numberToWords('-3.14', 'vi')).toBe('âm ba phẩy một bốn');
    expect(numberToWords('-3.14', 'zh')).toBe('负三点一四');
    expect(numberToWords('0.05', 'fr')).toBe('zéro virgule zéro cinq');
  });

  it('does not sign zero', () => {
    for (const language of numberToWordsLanguages) {
      expect(numberToWords('-0', language)).toBe(numberToWords('0', language));
    }
  });

  it('spells the largest supported number and rejects larger ones in every language', () => {
    for (const language of numberToWordsLanguages) {
      expect(numberToWords('999999999999999999999', language)).not.toBe('');
      expect(() => numberToWords('1000000000000000000000', language)).toThrow(NumberToWordsError);
    }
    expect(numberToWords('999999999999999999999', 'zh')).toBe('九万九千九百九十九亿九千九百九十九万九千九百九十九亿九千九百九十九万九千九百九十九');
  });

  it('reports why a number was rejected', () => {
    expect(() => numberToWords('abc', 'fr')).toThrow(expect.objectContaining({ reason: 'invalid' }));
    expect(() => numberToWords('1'.repeat(22), 'fr')).toThrow(expect.objectContaining({ reason: 'tooLarge' }));
  });

  it('knows the app languages', () => {
    expect(numberToWordsLanguages).toEqual(['en', 'de', 'es', 'fr', 'no', 'pt', 'uk', 'vi', 'zh']);
    expect(isNumberToWordsLanguage('fr')).toBe(true);
    expect(isNumberToWordsLanguage('it')).toBe(false);
    expect(isNumberToWordsLanguage('toString')).toBe(false);
  });
});
