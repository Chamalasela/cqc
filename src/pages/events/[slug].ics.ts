/** Calendar download for every event with a confirmed start date. */
import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { EVENT_FORMAT_LABELS, type EventEntry } from '../../lib/content';
import { buildIcs } from '../../lib/ics';

export const getStaticPaths = (async () => {
  const events = await getCollection('events');
  return events
    .filter((event) => !!event.data.startDate)
    .map((event) => ({ params: { slug: event.id }, props: { event } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props, site }) => {
  const { event } = props as { event: EventEntry };
  const ev = event.data;
  const host = site?.hostname ?? 'colomboqualitycamp.com';
  const location = ev.venue ?? (ev.format ? EVENT_FORMAT_LABELS[ev.format] : undefined);

  const body = buildIcs({
    uid: `${event.id}@${host}`,
    title: ev.title,
    description: ev.description,
    url: new URL(`/events/${event.id}`, site).href,
    startDate: ev.startDate!,
    endDate: ev.endDate,
    startTime: ev.startTime,
    endTime: ev.endTime,
    timezone: ev.timezone,
    location,
  });

  return new Response(body, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `attachment; filename="${event.id}.ics"`,
    },
  });
};
