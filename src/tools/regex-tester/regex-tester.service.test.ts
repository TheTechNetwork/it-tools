import { describe, expect, it } from 'vitest';
import { estimateSampleLength, generateRegexSample, matchRegex, MAX_SAMPLE_LENGTH } from './regex-tester.service';

const regexesData = [
  {
    regex: '',
    text: '',
    flags: '',
    result: [],
  },
  {
    regex: '.*',
    text: '',
    flags: '',
    result: [],
  },
  {
    regex: '',
    text: 'aaa',
    flags: '',
    result: [],
  },
  {
    regex: 'a',
    text: 'baaa',
    flags: '',
    result: [
      {
        captures: [],
        groups: [],
        index: 1,
        value: 'a',
      },
    ],
  },
  {
    regex: '(.)(?<g>r)',
    text: 'azertyr',
    flags: 'g',
    result: [
      {
        captures: [
          {
            end: 3,
            name: '1',
            start: 2,
            value: 'e',
          },
          {
            end: 4,
            name: '2',
            start: 3,
            value: 'r',
          },
        ],
        groups: [
          {
            end: 4,
            name: 'g',
            start: 3,
            value: 'r',
          },
        ],
        index: 2,
        value: 'er',
      },
      {
        captures: [
          {
            end: 6,
            name: '1',
            start: 5,
            value: 'y',
          },
          {
            end: 7,
            name: '2',
            start: 6,
            value: 'r',
          },
        ],
        groups: [
          {
            end: 7,
            name: 'g',
            start: 6,
            value: 'r',
          },
        ],
        index: 5,
        value: 'yr',
      },
    ],
  },
  {
    // Optional numbered and named groups that don't participate in the match
    // exercise the non-participating-capture branches (undefined indices are
    // skipped for both numbered captures and named groups).
    regex: '(?<x>a)(?<y>b)?c',
    text: 'ac',
    flags: 'g',
    result: [
      {
        captures: [
          {
            end: 1,
            name: '1',
            start: 0,
            value: 'a',
          },
        ],
        groups: [
          {
            end: 1,
            name: 'x',
            start: 0,
            value: 'a',
          },
        ],
        index: 0,
        value: 'ac',
      },
    ],
  },
];

describe('regex-tester', () => {
  for (const reg of regexesData) {
    const { regex, text, flags, result: expected_result } = reg;
    it(`should matchRegex("`, async () => {
      const result = matchRegex(regex, text, `${flags}d`);

      expect(result).to.deep.equal(expected_result);
    });
  }
});

describe('generateRegexSample', () => {
  it('returns a string that matches the pattern', () => {
    for (const pattern of ['[a-f0-9]{8}', '(?<year>\\d{4})-\\d{2}', '(ab|cd)+\\1', '^x*y?$']) {
      const sample = generateRegexSample(pattern);
      expect(new RegExp(pattern.replace(/\(\?<[^>]*>/g, '(?:')).test(sample), `${pattern} -> ${sample}`).toBe(true);
    }
  });

  it('gives no sample for patterns whose samples could be huge, without generating them', () => {
    const start = performance.now();
    for (const pattern of ['a{100000000}', '(a{1000}){1000}', '((a{100}){100})\\1{100}', '(x*){100000}']) {
      expect(generateRegexSample(pattern), pattern).toBe('');
    }
    expect(performance.now() - start).toBeLessThan(500);
    expect(generateRegexSample(`a{${MAX_SAMPLE_LENGTH / 2}}`)).toHaveLength(MAX_SAMPLE_LENGTH / 2);
  });

  it('gives no sample for an invalid pattern', () => {
    expect(generateRegexSample('(')).toBe('');
  });
});

describe('estimateSampleLength', () => {
  const char = { type: 7, value: 97 };

  it('takes the longest alternative and ignores lookarounds and anchors', () => {
    const root = { type: 0, options: [[char], [char, char, char]] };
    expect(estimateSampleLength(root, 10)).toBe(6);
    expect(estimateSampleLength({ type: 1, followedBy: true, stack: [char] }, 10)).toBe(0);
    expect(estimateSampleLength({ type: 1, notFollowedBy: true, stack: [char] }, 10)).toBe(0);
    expect(estimateSampleLength({ type: 2 }, 10)).toBe(0);
    expect(estimateSampleLength({ type: 1 }, 10)).toBe(0);
  });

  it('counts open-ended repetitions as their minimum plus the cap', () => {
    expect(estimateSampleLength({ type: 5, max: Infinity, value: char }, 10)).toBe(20);
    expect(estimateSampleLength({ type: 5, min: 5, max: Infinity, value: char }, 10)).toBe(30);
    expect(estimateSampleLength({ type: 5, value: char }, 10)).toBe(0);
    expect(estimateSampleLength({ type: 6, value: 1 }, 10, 7)).toBe(7);
  });
});
