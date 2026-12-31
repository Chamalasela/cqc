/**
 * Typed helpers over the content collections. Pages use these instead of
 * querying collections ad hoc, so business rules live in one place.
 */
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

export type Edition = CollectionEntry<'editions'>;
export type Speaker = CollectionEntry<'speakers'>;
export type Session = CollectionEntry<'sessions'>;
export type Resource = CollectionEntry<'resources'>;
export type EventEntry = CollectionEntry<'events'>;
export type Topic = CollectionEntry<'topics'>;
export type Partner = CollectionEntry<'partners'>;

export async function getSite() {
  const entry = await getEntry('site', 'config');
  if (!entry) throw new Error('Missing src/content/site/config.yaml');
  return entry.data;
}

export async function getTopics(): Promise<Topic[]> {
  return (await getCollection('topics')).sort((a, b) => a.data.order - b.data.order);
}

export async function getEditions(): Promise<Edition[]> {
  return (await getCollection('editions')).sort((a, b) => b.data.year - a.data.year);
}

export async function getEdition(year: number): Promise<Edition | undefined> {
  return (await getEditions()).find((e) => e.data.year === year);
}

export async function getFeaturedEdition(): Promise<Edition> {
  const site = await getSite();
  const edition = await getEdition(site.featuredEditionYear);
  if (!edition) {
    throw new Error(
      `site/config.yaml featuredEditionYear is ${site.featuredEditionYear}, but no matching file exists in src/content/editions/`,
    );
  }
  return edition;
}

const byName = (a: Speaker, b: Speaker) => a.data.name.localeCompare(b.data.name, 'en');

export async function getSpeakers(): Promise<Speaker[]> {
  return (await getCollection('speakers')).sort(byName);
}

/**
 * Speakers to list for an edition. For editions that have not happened yet,
 * only speakers explicitly marked `confirmedUpcoming` are returned, so a
 * draft entry can never be shown as a confirmed speaker by accident.
 */
export async function getEditionSpeakers(edition: Edition): Promise<Speaker[]> {
  const past = edition.data.stage === 'completed' || edition.data.stage === 'in-progress';
  return (await getSpeakers()).filter((s) =>
    s.data.appearances.some((a) => a.year === edition.data.year && (past || a.confirmedUpcoming)),
  );
}

export function appearanceFor(speaker: Speaker, year: number) {
  return speaker.data.appearances.find((a) => a.year === year);
}

export function latestAppearance(speaker: Speaker) {
  return [...speaker.data.appearances].sort((a, b) => b.year - a.year)[0]!;
}

export function speakerYears(speaker: Speaker): number[] {
  return [...new Set(speaker.data.appearances.map((a) => a.year))].sort((a, b) => b - a);
}

export function speakerTopicIds(speaker: Speaker): string[] {
  return [...new Set(speaker.data.appearances.flatMap((a) => a.topics.map((t) => t.id)))];
}

export function initials(name: string): string {
  const words = name
    .replace(/^(Dr|Prof|Mr|Mrs|Ms)\.?\s+/i, '')
    .split(/\s+/)
    .filter(Boolean);
  const first = words[0]?.[0] ?? '';
  const last = words.length > 1 ? (words[words.length - 1]?.[0] ?? '') : '';
  return (first + last).toUpperCase();
}

export async function getSessions(year?: number): Promise<Session[]> {
  const all = await getCollection('sessions');
  return all
    .filter((s) => year === undefined || s.data.year === year)
    .sort(
      (a, b) =>
        a.data.year - b.data.year ||
        (a.data.day ?? 0) - (b.data.day ?? 0) ||
        (a.data.startTime ?? '').localeCompare(b.data.startTime ?? ''),
    );
}

export async function getResources(): Promise<Resource[]> {
  return (await getCollection('resources')).sort(
    (a, b) => b.data.year - a.data.year || a.data.title.localeCompare(b.data.title, 'en'),
  );
}

export async function getPartners(): Promise<Partner[]> {
  return (await getCollection('partners')).sort((a, b) => a.data.order - b.data.order);
}

const DAY = 24 * 60 * 60 * 1000;

/** First day of the month for an event that records only `month` (YYYY-MM). */
export function eventMonthStart(event: EventEntry): Date | undefined {
  return event.data.month ? new Date(`${event.data.month}-01T00:00:00Z`) : undefined;
}

/** "December 2018" for an event that records only its month. */
export function eventMonthLabel(event: EventEntry): string | undefined {
  const start = eventMonthStart(event);
  return start?.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

/**
 * An event is upcoming until the end of its last day. One that records only a
 * month is upcoming until that month is over. With no date at all, the
 * `upcoming` flag decides.
 */
export function isUpcomingEvent(event: EventEntry, now: Date = new Date()): boolean {
  const last = event.data.endDate ?? event.data.startDate;
  if (last) return last.getTime() + DAY > now.getTime();
  const month = eventMonthStart(event);
  if (month) {
    const nextMonth = Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 1);
    return nextMonth > now.getTime();
  }
  return event.data.upcoming ?? false;
}

export async function getEvents(): Promise<{ upcoming: EventEntry[]; past: EventEntry[] }> {
  const all = await getCollection('events');
  const time = (e: EventEntry) =>
    (e.data.startDate ?? eventMonthStart(e))?.getTime() ?? Number.MAX_SAFE_INTEGER;
  return {
    upcoming: all.filter((e) => isUpcomingEvent(e)).sort((a, b) => time(a) - time(b)),
    past: all.filter((e) => !isUpcomingEvent(e)).sort((a, b) => time(b) - time(a)),
  };
}

export const EVENT_TYPE_LABELS = {
  conference: 'Conference',
  'knowledge-sharing': 'Knowledge sharing session',
  webinar: 'Webinar',
  workshop: 'Workshop',
  meetup: 'Community meetup',
  training: 'Technical training',
  'leadership-forum': 'Leadership forum',
} as const;

export const EVENT_FORMAT_LABELS = {
  online: 'Online',
  'in-person': 'In person',
  hybrid: 'Hybrid',
} as const;

export const RESOURCE_TYPE_LABELS = {
  recording: 'Conference recording',
  slides: 'Presentation slides',
  article: 'Article',
  tutorial: 'Tutorial',
  'workshop-material': 'Workshop material',
} as const;

export const REGISTRATION_STATUS_LABELS = {
  'not-open': 'Registration not yet open',
  open: 'Registration open',
  closed: 'Registration closed',
  'not-required': 'No registration required',
  'invite-only': 'By invitation only',
} as const;
