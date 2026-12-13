import {
  formatISO,
  formatISO9075,
  formatRFC3339,
  formatRFC7231,
  fromUnixTime,
  getTime,
  getUnixTime,
  isDate,
  isValid,
  parseISO,
} from 'date-fns';
import {
  dateToExcelFormat,
  excelFormatToDate,
  isExcelFormat,
  isISO8601DateTimeString,
  isISO9075DateString,
  isMongoObjectId,
  isRFC3339DateString,
  isRFC7231DateString,
  isTimestamp,
  isUnixTimestamp,
  isUTCDateString,
} from './date-time-converter.models';

export interface DateFormatDefinition {
  key: string;
  fromDate: (date: Date) => string;
  toDate: (value: string) => Date;
  formatMatcher: (dateString: string) => boolean;
}

const toDate = (date: string) => new Date(date);

// The order is the one the tool shows, and the one detection tries: the first
// format whose matcher accepts the input wins.
export const dateFormats = [
  {
    key: 'jsLocale',
    fromDate: date => date.toString(),
    toDate,
    formatMatcher: () => false,
  },
  {
    key: 'iso8601',
    fromDate: formatISO,
    toDate: parseISO,
    formatMatcher: isISO8601DateTimeString,
  },
  {
    key: 'iso9075',
    fromDate: formatISO9075,
    toDate: parseISO,
    formatMatcher: isISO9075DateString,
  },
  {
    key: 'rfc3339',
    fromDate: formatRFC3339,
    toDate,
    formatMatcher: isRFC3339DateString,
  },
  {
    key: 'rfc7231',
    fromDate: formatRFC7231,
    toDate,
    formatMatcher: isRFC7231DateString,
  },
  {
    key: 'unixTimestamp',
    fromDate: date => String(getUnixTime(date)),
    toDate: sec => fromUnixTime(+sec),
    formatMatcher: isUnixTimestamp,
  },
  {
    key: 'timestamp',
    fromDate: date => String(getTime(date)),
    // Not date-fns' parseJSON: it only reads ISO strings, so it rejected every
    // millisecond timestamp typed into the tool.
    toDate: ms => new Date(Number(ms)),
    formatMatcher: isTimestamp,
  },
  {
    key: 'utc',
    fromDate: date => date.toUTCString(),
    toDate,
    formatMatcher: isUTCDateString,
  },
  {
    key: 'mongoObjectId',
    fromDate: date => `${Math.floor(date.getTime() / 1000).toString(16)}0000000000000000`,
    toDate: objectId => new Date(Number.parseInt(objectId.substring(0, 8), 16) * 1000),
    formatMatcher: isMongoObjectId,
  },
  {
    key: 'excel',
    fromDate: dateToExcelFormat,
    toDate: excelFormatToDate,
    formatMatcher: isExcelFormat,
  },
] as const satisfies readonly DateFormatDefinition[];

export type DateFormatKey = typeof dateFormats[number]['key'];

export const dateFormatKeys = dateFormats.map(({ key }) => key) as DateFormatKey[];

export function detectDateFormat(value: string): DateFormatKey | undefined {
  return dateFormats.find(({ formatMatcher }) => formatMatcher(value))?.key;
}

export function convertDateTime({ value, from }: { value: string; from?: DateFormatKey }) {
  const key = from ?? detectDateFormat(value);
  const format = dateFormats.find(candidate => candidate.key === key);
  if (!format) {
    throw new Error('Could not detect the date format; pass it explicitly.');
  }

  const date = format.toDate(value);
  if (!isDate(date) || !isValid(date)) {
    throw new Error(`Invalid date for the ${format.key} format.`);
  }

  return {
    from: format.key,
    formats: Object.fromEntries(dateFormats.map(({ key, fromDate }) => [key, fromDate(date)])) as Record<DateFormatKey, string>,
  };
}
