/** schema.org structured data builders. */
import { isoDay, zonedTimeToUtc } from './dates';

interface SiteLike {
  name: string;
  description: string;
  email: string;
  foundedYear: number;
  social: {
    linkedin?: string | undefined;
    youtube?: string | undefined;
    facebook?: string | undefined;
  };
}

export function organizationSchema(site: SiteLike, origin: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${origin}/#organization`,
    name: site.name,
    alternateName: 'CQC',
    url: origin,
    description: site.description,
    email: site.email,
    foundingDate: String(site.foundedYear),
    address: { '@type': 'PostalAddress', addressLocality: 'Colombo', addressCountry: 'LK' },
    sameAs: [site.social.linkedin, site.social.youtube, site.social.facebook].filter(Boolean),
  };
}

interface EventLike {
  name: string;
  description: string;
  url: string;
  startDate?: Date | undefined;
  endDate?: Date | undefined;
  startTime?: string | undefined;
  endTime?: string | undefined;
  timezone: string;
  format?: 'online' | 'virtual' | 'in-person' | 'hybrid' | undefined;
  venue?: string | undefined;
}

/** Returns undefined when dates are not confirmed — Event data requires a start date. */
export function eventSchema(event: EventLike, organizerName: string, origin: string) {
  if (!event.startDate) return undefined;
  const last = event.endDate ?? event.startDate;
  const start = event.startTime
    ? zonedTimeToUtc(event.startDate, event.startTime, event.timezone).toISOString()
    : isoDay(event.startDate);
  const end = event.endTime
    ? zonedTimeToUtc(last, event.endTime, event.timezone).toISOString()
    : isoDay(last);

  const mode =
    event.format === 'online' || event.format === 'virtual'
      ? 'https://schema.org/OnlineEventAttendanceMode'
      : event.format === 'hybrid'
        ? 'https://schema.org/MixedEventAttendanceMode'
        : event.format === 'in-person'
          ? 'https://schema.org/OfflineEventAttendanceMode'
          : undefined;

  const location =
    event.format === 'online' || event.format === 'virtual'
      ? { '@type': 'VirtualLocation', url: event.url }
      : event.venue
        ? { '@type': 'Place', name: event.venue }
        : undefined;

  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.name,
    description: event.description,
    url: event.url,
    startDate: start,
    endDate: end,
    ...(mode ? { eventAttendanceMode: mode } : {}),
    ...(location ? { location } : {}),
    organizer: { '@type': 'Organization', name: organizerName, url: origin },
  };
}
