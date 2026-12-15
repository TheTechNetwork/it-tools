import { describe, expect, it } from 'vitest';
import { getCronDescription, isCronValid } from './crontab-generator.service';

describe('crontab-generator', () => {
  describe('isCronValid', () => {
    it('validates standard 5-field crons', () => {
      expect(isCronValid('* * * * *')).toBe(true);
      expect(isCronValid('40 * * * *')).toBe(true);
      expect(isCronValid('*/5 * * * *')).toBe(true);
      expect(isCronValid('0 0 1 1 *')).toBe(true);
      expect(isCronValid('1-10 * * * *')).toBe(true);
      expect(isCronValid('1,10 * * * *')).toBe(true);
    });

    it('validates crons with seconds', () => {
      expect(isCronValid('* * * * * *')).toBe(true);
      expect(isCronValid('0 0 12 * * *')).toBe(true);
    });

    it('validates crons with aliases', () => {
      expect(isCronValid('0 0 * * mon')).toBe(true);
      expect(isCronValid('0 0 1 jan *')).toBe(true);
    });

    it('rejects invalid crons', () => {
      expect(isCronValid('')).toBe(false);
      expect(isCronValid('foo')).toBe(false);
      expect(isCronValid('* * *')).toBe(false);
      expect(isCronValid('60 * * * *')).toBe(false);
      expect(isCronValid('* 24 * * *')).toBe(false);
      expect(isCronValid('* * 32 * *')).toBe(false);
      expect(isCronValid('* * * 13 *')).toBe(false);
      expect(isCronValid('* * * * * * *')).toBe(false);
    });

    it('validates lists, ranges, steps and names in every field', () => {
      expect(isCronValid('0,30 9-17/2 1-15 jan-MAR mon-fri')).toBe(true);
      expect(isCronValid('*/15 0 1,15 * SUN,sat')).toBe(true);
      expect(isCronValid('59 23 31 12 6')).toBe(true);
      expect(isCronValid('00 05 01 01 00')).toBe(true);
      expect(isCronValid('0 0 ? * mon')).toBe(true);
      expect(isCronValid('0 0 1 * ?')).toBe(true);
    });

    it('rejects malformed fields', () => {
      for (const cron of [
        '*/0 * * * *', // zero step
        '*/ * * * *', // empty step
        '*/*/* * * * *',
        '1/mon * * * *', // a name as a step
        '5-1 * * * *', // reversed range
        '1-2-3 * * * *',
        '1, * * * *', // empty list item
        '1* * * * *',
        '-1 * * * *',
        '* * 0 * *', // day of month starts at 1
        '* * * 0 *', // month starts at 1
        '* * * * 7', // Sunday is 0 only
        '* * * janfeb *',
        '* * * * monday',
        '0 0 ? * ?', // both days blank
        '? * * * *',
        '60 * * * * *', // seconds above 59
      ]) {
        expect(isCronValid(cron), cron).toBe(false);
      }
    });
  });

  describe('getCronDescription', () => {
    const defaultConfig = {
      verbose: true,
      dayOfWeekStartIndexZero: true,
      use24HourTimeFormat: true,
      throwExceptionOnParseError: true,
    };

    it('describes known schedules', () => {
      expect(getCronDescription('40 * * * *', defaultConfig)).toBe('At 40 minutes past the hour, every hour, every day');
      expect(getCronDescription('* * * * *', defaultConfig)).toBe('Every minute, every hour, every day');
      expect(getCronDescription('*/5 * * * *', defaultConfig)).toBe('Every 5 minutes, every hour, every day');
      expect(getCronDescription('0 9 * * 1-5', defaultConfig)).toBe('At 09:00, Monday through Friday');
    });

    it('returns a blank string for @-shorthands, which cron-validator does not support', () => {
      expect(isCronValid('@hourly')).toBe(false);
      expect(getCronDescription('@hourly', defaultConfig)).toBe(' ');
    });

    it('honors the use24HourTimeFormat option', () => {
      expect(getCronDescription('0 0 * * *', { use24HourTimeFormat: true })).toBe('At 00:00');
      expect(getCronDescription('0 0 * * *', { use24HourTimeFormat: false })).toBe('At 12:00 AM');
    });

    it('describes crons without any config', () => {
      expect(getCronDescription('0 0 * * *')).toBe('At 12:00 AM');
    });

    it('returns a blank string for invalid crons', () => {
      expect(getCronDescription('invalid', defaultConfig)).toBe(' ');
      expect(getCronDescription('* * *', defaultConfig)).toBe(' ');
      expect(getCronDescription('', defaultConfig)).toBe(' ');
    });
  });
});
