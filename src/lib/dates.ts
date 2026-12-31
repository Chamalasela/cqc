/**
 * Date helpers. Content dates are calendar dates (YYYY-MM-DD) and are parsed as
 * UTC midnight, so they are always formatted in UTC to avoid off-by-one days.
 */
const LOCALE = 'en-GB';

const fmt = (d: Date, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(LOCALE, { timeZone: 'UTC', ...opts }).format(d);

export function formatDate(d: Date): string {
  return fmt(d, { day: 'numeric', month: 'long', year: 'numeric' });
}

/** "16–20 February 2026", "28 February – 2 March 2026" or a single date. */
export function formatDateRange(start: Date, end?: Date): string {
  if (!end || start.getTime() === end.getTime()) return formatDate(start);
  const sameYear = start.getUTCFullYear() === end.getUTCFullYear();
  const sameMonth = sameYear && start.getUTCMonth() === end.getUTCMonth();
  if (sameMonth) return `${fmt(start, { day: 'numeric' })}–${formatDate(end)}`;
  if (sameYear) return `${fmt(start, { day: 'numeric', month: 'long' })} – ${formatDate(end)}`;
  return `${formatDate(start)} – ${formatDate(end)}`;
}

/** "17:00" → "5:00 PM" */
export function formatTime(hhmm: string): string {
  const [h = 0, m = 0] = hhmm.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function formatTimeRange(start?: string, end?: string): string | undefined {
  if (!start) return undefined;
  return end ? `${formatTime(start)} – ${formatTime(end)}` : formatTime(start);
}

/** Human label for an IANA timezone, e.g. "Sri Lanka time (UTC+5:30)". */
export function timezoneLabel(tz: string): string {
  if (tz === 'Asia/Colombo') return 'Sri Lanka time (UTC+5:30)';
  return tz.replace(/_/g, ' ');
}

export function isoDay(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/**
 * Converts a wall-clock time in an IANA timezone to the matching UTC instant.
 * Used for calendar files and structured data.
 */
export function zonedTimeToUtc(day: Date, hhmm: string, timeZone: string): Date {
  const [h = 0, m = 0] = hhmm.split(':').map(Number);
  const guess = Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), h, m);
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
  }).formatToParts(new Date(guess));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  const asIfUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'));
  return new Date(guess - (asIfUtc - guess));
}
