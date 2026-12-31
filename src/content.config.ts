/**
 * Content collections — the single source of truth for everything organizers
 * edit. Every file under src/content/ is validated against these schemas at
 * build time, so a typo or a missing required field fails the build instead of
 * reaching the live site.
 *
 * See README.md → "Content management guide" for how to edit each collection.
 */
import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const yaml = (dir: string) => glob({ pattern: '**/*.{yaml,yml}', base: `./src/content/${dir}` });

const httpsUrl = z.url().refine((u) => u.startsWith('https://'), 'Links must use https://');
const time24h = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use 24-hour HH:MM');
const isoDate = z.coerce.date();

const link = z.object({ label: z.string(), url: httpsUrl });

const price = z.object({
  amount: z.number().positive(),
  currency: z.enum(['LKR', 'USD']),
  note: z.string().optional(),
});

const registrationOption = z.object({
  url: httpsUrl,
  label: z.string().optional(),
  price: price.optional(),
});

/** Lifecycle stage of a Quality Week edition. Drives what the page shows. */
export const editionStages = [
  'announcement',
  'call-for-speakers',
  'registration-open',
  'in-progress',
  'completed',
] as const;

export const eventTypes = [
  'conference',
  'knowledge-sharing',
  'webinar',
  'workshop',
  'meetup',
  'training',
  'leadership-forum',
] as const;
export const resourceTypes = [
  'recording',
  'slides',
  'article',
  'tutorial',
  'workshop-material',
] as const;

const topics = defineCollection({
  loader: yaml('topics'),
  schema: z.object({
    name: z.string(),
    description: z.string(),
    /** Lucide icon key registered in src/components/TopicIcon.astro */
    icon: z.string(),
    order: z.number().int(),
  }),
});

const editions = defineCollection({
  loader: yaml('editions'),
  schema: z
    .object({
      year: z.number().int().min(2020),
      title: z.string(),
      stage: z.enum(editionStages),
      /** Official theme. Leave out until organizers have confirmed it. */
      theme: z.string().optional(),
      /** Short line used in cards and meta descriptions. */
      summary: z.string(),
      /** Intro paragraphs for the edition page. */
      intro: z.array(z.string()).default([]),
      startDate: isoDate.optional(),
      endDate: isoDate.optional(),
      dailyStartTime: time24h.optional(),
      dailyEndTime: time24h.optional(),
      timezone: z.string().default('Asia/Colombo'),
      format: z.enum(['virtual', 'in-person', 'hybrid']).optional(),
      venue: z.string().optional(),
      days: z.number().int().positive().optional(),
      speakerCounts: z
        .object({
          international: z.number().int().nonnegative(),
          local: z.number().int().nonnegative(),
        })
        .optional(),
      /** false = the listed speakers are a selection, not the full roster. */
      rosterComplete: z.boolean().default(false),
      topics: z.array(reference('topics')).default([]),
      /** false = topics are shown as "suggested" until confirmed. */
      topicsConfirmed: z.boolean().default(false),
      /** Free-text focus notes reported for a past edition. */
      highlights: z.array(z.string()).default([]),
      callForSpeakers: z
        .object({ url: httpsUrl, deadline: isoDate.optional(), note: z.string().optional() })
        .optional(),
      registration: z
        .object({
          local: registrationOption.optional(),
          international: registrationOption.optional(),
          note: z.string().optional(),
        })
        .optional(),
      faqs: z.array(z.object({ question: z.string(), answer: z.string() })).default([]),
      announcements: z.array(link).default([]),
      partners: z.array(reference('partners')).default([]),
      sources: z.array(link).default([]),
    })
    .refine((e) => !e.endDate || !!e.startDate, 'endDate requires startDate')
    .refine(
      (e) => !e.startDate || !e.endDate || e.endDate >= e.startDate,
      'endDate must not be before startDate',
    )
    .refine(
      (e) => e.stage !== 'call-for-speakers' || !!e.callForSpeakers,
      'stage "call-for-speakers" requires callForSpeakers.url',
    )
    .refine(
      (e) =>
        e.stage !== 'registration-open' ||
        !!e.registration?.local ||
        !!e.registration?.international,
      'stage "registration-open" requires at least one registration link',
    ),
});

const speakers = defineCollection({
  loader: yaml('speakers'),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      /** Approved portrait in src/assets/speakers/. Initials are shown when absent. */
      portrait: image().optional(),
      /** Only set when verified. */
      locality: z.enum(['local', 'international']).optional(),
      country: z.string().optional(),
      bio: z.string().optional(),
      linkedin: httpsUrl.optional(),
      /** Set true only when the speaker is confirmed for an upcoming edition. */
      appearances: z
        .array(
          z.object({
            year: z.number().int(),
            /** Role and organization as published for that year. */
            jobTitle: z.string().optional(),
            organization: z.string().optional(),
            /** Session title if verified, otherwise the publicly reported subject. */
            sessionTitle: z.string().optional(),
            subject: z.string().optional(),
            topics: z.array(reference('topics')).default([]),
            confirmedUpcoming: z.boolean().default(false),
          }),
        )
        .min(1),
    }),
});

const sessions = defineCollection({
  loader: yaml('sessions'),
  schema: z.object({
    title: z.string(),
    year: z.number().int(),
    day: z.number().int().positive().optional(),
    date: isoDate.optional(),
    startTime: time24h.optional(),
    endTime: time24h.optional(),
    description: z.string().optional(),
    speakers: z.array(reference('speakers')).default([]),
    topics: z.array(reference('topics')).default([]),
    recording: reference('resources').optional(),
  }),
});

const resources = defineCollection({
  loader: yaml('resources'),
  schema: z.object({
    title: z.string(),
    type: z.enum(resourceTypes),
    /** Public link. Only add resources whose link has been checked. */
    url: httpsUrl,
    /** YouTube video id — enables the privacy-enhanced inline player. */
    youtubeId: z
      .string()
      .regex(/^[\w-]{11}$/)
      .optional(),
    year: z.number().int(),
    description: z.string().optional(),
    topics: z.array(reference('topics')).default([]),
    speakers: z.array(reference('speakers')).default([]),
    featured: z.boolean().default(false),
    /** Date the link was last checked by a person or the link checker. */
    verifiedOn: isoDate,
  }),
});

const events = defineCollection({
  loader: yaml('events'),
  schema: ({ image }) =>
    z
      .object({
        title: z.string(),
        type: z.enum(eventTypes),
        description: z.string(),
        /** Optional theme and tagline, shown on the event page as written. */
        theme: z.string().optional(),
        tagline: z.string().optional(),
        details: z.array(z.string()).default([]),
        /** First day (and last day for multi-day events). Leave out until confirmed. */
        startDate: isoDate.optional(),
        endDate: isoDate.optional(),
        /** For a past event whose exact day is not recorded: the month, as YYYY-MM. */
        month: z
          .string()
          .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use YYYY-MM')
          .optional(),
        /** Daily start/end in the event timezone. */
        startTime: time24h.optional(),
        endTime: time24h.optional(),
        timezone: z.string().default('Asia/Colombo'),
        format: z.enum(['online', 'in-person', 'hybrid']).optional(),
        venue: z.string().optional(),
        speakers: z.array(reference('speakers')).default([]),
        /** People who presented but have no page in the speakers directory. */
        presenters: z
          .array(
            z.object({
              name: z.string(),
              jobTitle: z.string().optional(),
              organization: z.string().optional(),
            }),
          )
          .default([]),
        registrationStatus: z
          .enum(['not-open', 'open', 'closed', 'not-required', 'invite-only'])
          .default('not-open'),
        registrationUrl: httpsUrl.optional(),
        image: image().optional(),
        imageAlt: z.string().optional(),
        agenda: z
          .array(
            z.object({
              time: z.string().optional(),
              title: z.string(),
              description: z.string().optional(),
            }),
          )
          .default([]),
        resources: z.array(reference('resources')).default([]),
        /** Links this event to a Quality Week edition page. */
        edition: reference('editions').optional(),
        /** Needed only for undated events: is it still ahead of us? */
        upcoming: z.boolean().optional(),
      })
      .refine(
        (e) => e.registrationStatus !== 'open' || !!e.registrationUrl,
        'registrationStatus "open" requires registrationUrl',
      )
      .refine((e) => !e.image || !!e.imageAlt, 'image requires imageAlt')
      .refine((e) => !e.month || !e.startDate, 'Give either startDate or month, not both')
      .refine(
        (e) => !!e.startDate || !!e.month || e.upcoming !== undefined,
        'Undated events must set month (YYYY-MM) or upcoming: true or false',
      ),
});

const partners = defineCollection({
  loader: yaml('partners'),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      tier: z.enum(['strategic', 'community', 'supporting']),
      description: z.string(),
      url: httpsUrl,
      /** Approved logo in src/assets/partners/. A text wordmark is used when absent. */
      logo: image().optional(),
      order: z.number().int().default(100),
    }),
});

const press = defineCollection({
  loader: yaml('press'),
  schema: z.object({
    title: z.string(),
    publication: z.string(),
    url: httpsUrl,
    date: isoDate,
    year: z.number().int(),
  }),
});

const site = defineCollection({
  loader: yaml('site'),
  schema: z.object({
    name: z.string(),
    shortName: z.string(),
    tagline: z.string(),
    description: z.string(),
    foundedYear: z.number().int(),
    /** The year of the first Quality Week. */
    qualityWeekSince: z.number().int(),
    location: z.string(),
    email: z.email(),
    /** The edition promoted in the header CTA and on the homepage. */
    featuredEditionYear: z.number().int(),
    social: z.object({
      linkedin: httpsUrl.optional(),
      youtube: httpsUrl.optional(),
      facebook: httpsUrl.optional(),
    }),
    /** Where official announcements are published. */
    announcementsUrl: httpsUrl,
    impact: z.array(z.object({ value: z.string(), label: z.string(), source: z.string() })),
    /** About page timeline, oldest first. Only organizer-confirmed milestones. */
    milestones: z.array(
      z.object({
        when: z.string(),
        text: z.string(),
        href: z.string().startsWith('/').optional(),
      }),
    ),
  }),
});

export const collections = {
  topics,
  editions,
  speakers,
  sessions,
  resources,
  events,
  partners,
  press,
  site,
};
