import { expect, test } from '@playwright/test';
import { formatDateRange, formatTimeRange, zonedTimeToUtc } from '../../src/lib/dates';
import { buildIcs } from '../../src/lib/ics';

const NOW = new Date('2026-12-30T08:00:00Z');
const base = {
  uid: 'sample@colomboqualitycamp.com',
  title: 'Sample, event; with punctuation',
  description: 'Line one\nLine two',
  url: 'https://colomboqualitycamp.com/events/sample',
  timezone: 'Asia/Colombo',
};

test('Asia/Colombo times convert to UTC (+5:30)', () => {
  const utc = zonedTimeToUtc(new Date('2026-02-16T00:00:00Z'), '17:00', 'Asia/Colombo');
  expect(utc.toISOString()).toBe('2026-02-16T11:30:00.000Z');
});

test('conversion respects daylight saving in other timezones', () => {
  expect(
    zonedTimeToUtc(new Date('2026-07-01T00:00:00Z'), '09:00', 'Europe/London').toISOString(),
  ).toBe('2026-07-01T08:00:00.000Z');
  expect(
    zonedTimeToUtc(new Date('2026-01-10T00:00:00Z'), '09:00', 'Europe/London').toISOString(),
  ).toBe('2026-01-10T09:00:00.000Z');
});

test('a timed multi-day event repeats daily', () => {
  const ics = buildIcs(
    {
      ...base,
      startDate: new Date('2025-02-17'),
      endDate: new Date('2025-02-21'),
      startTime: '17:00',
      endTime: '18:30',
    },
    NOW,
  );
  expect(ics).toContain('DTSTART:20250217T113000Z');
  expect(ics).toContain('DTEND:20250217T130000Z');
  expect(ics).toContain('RRULE:FREQ=DAILY;COUNT=5');
  expect(ics).toContain('DTSTAMP:20261230T080000Z');
});

test('a single timed event has no recurrence rule', () => {
  const ics = buildIcs(
    { ...base, startDate: new Date('2027-03-01'), startTime: '18:00', endTime: '19:00' },
    NOW,
  );
  expect(ics).toContain('DTSTART:20270301T123000Z');
  expect(ics).not.toContain('RRULE');
});

test('an event without times becomes an all-day entry with an exclusive end date', () => {
  const ics = buildIcs(
    { ...base, startDate: new Date('2027-03-01'), endDate: new Date('2027-03-02') },
    NOW,
  );
  expect(ics).toContain('DTSTART;VALUE=DATE:20270301');
  expect(ics).toContain('DTEND;VALUE=DATE:20270303');
});

test('output follows the iCalendar text rules', () => {
  const ics = buildIcs(
    { ...base, startDate: new Date('2027-03-01'), location: 'Colombo, Sri Lanka' },
    NOW,
  );
  expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
  expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
  expect(ics).toContain('SUMMARY:Sample\\, event\\; with punctuation');
  expect(ics).toContain('LOCATION:Colombo\\, Sri Lanka');
  expect(ics).toContain('Line one\\nLine two');
  for (const line of ics.split('\r\n')) {
    expect(Buffer.byteLength(line, 'utf8')).toBeLessThanOrEqual(75);
  }
  expect(ics.split('\r\n').filter((l) => l === 'BEGIN:VEVENT')).toHaveLength(1);
});

test('date ranges and times are formatted for readers', () => {
  expect(formatDateRange(new Date('2026-02-16'), new Date('2026-02-20'))).toBe(
    '16–20 February 2026',
  );
  expect(formatDateRange(new Date('2026-02-27'), new Date('2026-03-03'))).toBe(
    '27 February – 3 March 2026',
  );
  expect(formatDateRange(new Date('2026-12-30'), new Date('2027-01-02'))).toBe(
    '30 December 2026 – 2 January 2027',
  );
  expect(formatDateRange(new Date('2026-02-16'))).toBe('16 February 2026');
  expect(formatTimeRange('17:00', '18:30')).toBe('5:00 PM – 6:30 PM');
  expect(formatTimeRange('00:15', '12:00')).toBe('12:15 AM – 12:00 PM');
  expect(formatTimeRange()).toBeUndefined();
});
