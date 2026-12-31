/**
 * Minimal RFC 5545 calendar file builder for events with confirmed dates.
 * Pure (no Astro imports) so it can be unit-tested.
 */
import { zonedTimeToUtc } from './dates';

export interface IcsEvent {
  uid: string;
  title: string;
  description: string;
  url: string;
  startDate: Date;
  endDate?: Date | undefined;
  startTime?: string | undefined;
  endTime?: string | undefined;
  timezone: string;
  location?: string | undefined;
}

const pad = (n: number) => String(n).padStart(2, '0');

const utcStamp = (d: Date) =>
  `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;

const dateStamp = (d: Date) =>
  `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`;

const escapeText = (s: string) =>
  s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

/** Folds lines longer than 75 octets, as the spec requires. */
function fold(line: string): string {
  const bytes = new TextEncoder();
  if (bytes.encode(line).length <= 75) return line;
  const out: string[] = [];
  let current = '';
  for (const ch of line) {
    const limit = out.length === 0 ? 75 : 74;
    if (bytes.encode(current + ch).length > limit) {
      out.push(current);
      current = ch;
    } else {
      current += ch;
    }
  }
  if (current) out.push(current);
  return out.join('\r\n ');
}

const DAY = 24 * 60 * 60 * 1000;

export function buildIcs(event: IcsEvent, now: Date = new Date()): string {
  const end = event.endDate ?? event.startDate;
  const dayCount = Math.round((end.getTime() - event.startDate.getTime()) / DAY) + 1;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Colombo Quality Camp//Events//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${event.uid}`,
    `DTSTAMP:${utcStamp(now)}`,
  ];

  if (event.startTime) {
    // Timed event: one occurrence per day, repeated across a multi-day event.
    const start = zonedTimeToUtc(event.startDate, event.startTime, event.timezone);
    const finish = event.endTime
      ? zonedTimeToUtc(event.startDate, event.endTime, event.timezone)
      : new Date(start.getTime() + 60 * 60 * 1000);
    lines.push(`DTSTART:${utcStamp(start)}`, `DTEND:${utcStamp(finish)}`);
    if (dayCount > 1) lines.push(`RRULE:FREQ=DAILY;COUNT=${dayCount}`);
  } else {
    // All-day event: DTEND is exclusive.
    lines.push(
      `DTSTART;VALUE=DATE:${dateStamp(event.startDate)}`,
      `DTEND;VALUE=DATE:${dateStamp(new Date(end.getTime() + DAY))}`,
    );
  }

  lines.push(
    `SUMMARY:${escapeText(event.title)}`,
    `DESCRIPTION:${escapeText(`${event.description}\n\n${event.url}`)}`,
    `URL:${event.url}`,
  );
  if (event.location) lines.push(`LOCATION:${escapeText(event.location)}`);
  lines.push('END:VEVENT', 'END:VCALENDAR');

  return lines.map(fold).join('\r\n') + '\r\n';
}
