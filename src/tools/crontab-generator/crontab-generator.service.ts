import cronstrue from 'cronstrue';

interface CronDescriptionConfig {
  verbose?: boolean;
  dayOfWeekStartIndexZero?: boolean;
  use24HourTimeFormat?: boolean;
  throwExceptionOnParseError?: boolean;
}

const MONTH_NAMES = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const WEEKDAY_NAMES = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

// One value of a field: a number, or a name (months from 1, weekdays from 0).
function parseValue(value: string, names: readonly string[], firstNameValue: number): number {
  if (/^\d+$/.test(value)) {
    return Number(value);
  }
  const index = names.indexOf(value.toLowerCase());
  return index === -1 ? Number.NaN : index + firstNameValue;
}

// A comma-separated list of "*", "n" or "n-m", each optionally followed by
// "/step" (step > 0). Names are not allowed as steps.
function isValidField(field: string, min: number, max: number, names: readonly string[] = [], firstNameValue = 0): boolean {
  return field.split(',').every((item) => {
    const [range, step, ...rest] = item.split('/');
    if (rest.length > 0 || (step !== undefined && !(/^\d+$/.test(step) && Number(step) > 0))) {
      return false;
    }
    if (range === '*') {
      return true;
    }
    const bounds = range.split('-');
    if (bounds.length > 2) {
      return false;
    }
    const [from, to = from] = bounds.map(bound => parseValue(bound, names, firstNameValue));
    return from >= min && to <= max && from <= to;
  });
}

// Five fields (minute hour day-of-month month day-of-week), or six with
// seconds first. "?" may stand for the day of month or the day of week, not
// both. Like the cron-validator package this replaces, "@hourly"-style
// shorthands are not accepted.
export function isCronValid(cron: string) {
  const fields = cron.trim().split(/\s+/);
  if (fields.length === 6 && !isValidField(fields.shift()!, 0, 59)) {
    return false;
  }
  if (fields.length !== 5) {
    return false;
  }
  const [minutes, hours, days, months, weekdays] = fields;
  return isValidField(minutes, 0, 59)
    && isValidField(hours, 0, 23)
    && (days === '?' || isValidField(days, 1, 31))
    && isValidField(months, 1, 12, MONTH_NAMES, 1)
    && (weekdays === '?' || isValidField(weekdays, 0, 6, WEEKDAY_NAMES))
    && !(days === '?' && weekdays === '?');
}

export function getCronDescription(cron: string, config?: CronDescriptionConfig): string {
  if (isCronValid(cron)) {
    return cronstrue.toString(cron, config);
  }
  return ' ';
}
