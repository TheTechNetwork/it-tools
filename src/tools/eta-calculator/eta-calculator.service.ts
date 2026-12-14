import { addMilliseconds, formatDuration } from 'date-fns';

export function formatMsDuration(duration: number) {
  const ms = Math.floor(duration % 1000);
  const secs = Math.floor(((duration - ms) / 1000) % 60);
  const mins = Math.floor((((duration - ms) / 1000 - secs) / 60) % 60);
  const hrs = Math.floor((((duration - ms) / 1000 - secs) / 60 - mins) / 60);

  return (
    formatDuration({
      hours: hrs,
      minutes: mins,
      seconds: secs,
    }) + (ms > 0 ? ` ${ms} ms` : '')
  );
}

// Time to consume `unitCount` units at `unitsPerTimeSpan` units every
// `timeSpanMs` milliseconds, and when that ends if it started at `startedAt`.
export function computeEta({ unitCount, unitsPerTimeSpan, timeSpanMs, startedAt }: {
  unitCount: number;
  unitsPerTimeSpan: number;
  timeSpanMs: number;
  startedAt: number | Date;
}): { durationMs: number; endAt: Date } {
  const durationMs = unitCount / (unitsPerTimeSpan / timeSpanMs);
  return { durationMs, endAt: addMilliseconds(startedAt, durationMs) };
}
