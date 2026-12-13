import { describe, expect, it } from 'vitest';
import { convertDateTime, dateFormatKeys, dateFormats, detectDateFormat } from './date-time-converter.service';

// 2023-04-12T21:10:24Z in the formats that do not depend on the time zone.
const expected = {
  rfc7231: 'Wed, 12 Apr 2023 21:10:24 GMT',
  unixTimestamp: '1681333824',
  timestamp: '1681333824000',
  utc: 'Wed, 12 Apr 2023 21:10:24 GMT',
  mongoObjectId: '64371e400000000000000000',
  excel: '45028.88222222222',
};

describe('date-time-converter service', () => {
  describe('detectDateFormat', () => {
    it.each([
      ['2023-04-12T23:10:24+02:00', 'iso8601'],
      ['2023-04-12 23:10:24', 'iso8601'],
      ['Wed, 12 Apr 2023 21:10:24 GMT', 'rfc7231'],
      ['1681333824', 'unixTimestamp'],
      ['1681333824000', 'timestamp'],
      ['64371e400000000000000000', 'mongoObjectId'],
      ['45028.88222222222', 'excel'],
      ['next tuesday', undefined],
      ['', undefined],
    ])('%s is detected as %s', (value, format) => {
      expect(detectDateFormat(value)).toBe(format);
    });
  });

  describe('convertDateTime', () => {
    it.each([
      ['2023-04-12T23:10:24+02:00', undefined, 'iso8601'],
      ['2023-04-12T21:10:24Z', 'rfc3339', 'rfc3339'],
      ['Wed, 12 Apr 2023 21:10:24 GMT', undefined, 'rfc7231'],
      ['Wed, 12 Apr 2023 21:10:24 GMT', 'utc', 'utc'],
      ['1681333824', undefined, 'unixTimestamp'],
      ['1681333824000', undefined, 'timestamp'],
      ['64371e400000000000000000', undefined, 'mongoObjectId'],
      ['45028.88222222222', undefined, 'excel'],
      ['2023-04-12T21:10:24.000Z', 'jsLocale', 'jsLocale'],
    ] as const)('converts %s (from: %s)', (value, from, detected) => {
      const result = convertDateTime({ value, from });

      expect(result.from).toBe(detected);
      expect(result.formats).toMatchObject(expected);
      expect(Object.keys(result.formats)).toEqual(dateFormatKeys);
    });

    it('reads a millisecond timestamp, which date-fns parseJSON rejected', () => {
      const timestamp = dateFormats.find(({ key }) => key === 'timestamp')!;

      expect(timestamp.toDate('1681333824000').toISOString()).toBe('2023-04-12T21:10:24.000Z');
    });

    it('round-trips every format through its own parser', () => {
      const date = new Date('2023-04-12T21:10:24Z');

      for (const { key, fromDate, toDate } of dateFormats) {
        expect(toDate(fromDate(date)).getTime(), key).toBe(date.getTime());
      }
    });

    it('throws when the format cannot be detected or the value does not fit it', () => {
      expect(() => convertDateTime({ value: 'next tuesday' })).toThrow('Could not detect the date format');
      expect(() => convertDateTime({ value: 'garbage', from: 'iso8601' })).toThrow('Invalid date for the iso8601 format.');
      expect(() => convertDateTime({ value: 'garbage', from: 'excel' })).toThrow('Invalid date');
    });
  });
});
