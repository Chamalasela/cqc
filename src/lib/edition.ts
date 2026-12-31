/**
 * Decides what a Quality Week edition page is allowed to show.
 *
 * This is deliberately a pure function with no Astro imports: it is the single
 * place where "only show registration / countdown / agenda / speakers when
 * approved information exists" is enforced, and it is unit-tested directly
 * (tests/edition-stages.spec.ts).
 */
export type EditionStage =
  'announcement' | 'call-for-speakers' | 'registration-open' | 'in-progress' | 'completed';

export interface Price {
  amount: number;
  currency: 'LKR' | 'USD';
  note?: string | undefined;
}

export interface RegistrationOption {
  url: string;
  label?: string | undefined;
  price?: Price | undefined;
}

export interface EditionInput {
  stage: EditionStage;
  startDate?: Date | undefined;
  endDate?: Date | undefined;
  theme?: string | undefined;
  callForSpeakers?:
    { url: string; deadline?: Date | undefined; note?: string | undefined } | undefined;
  registration?:
    | {
        local?: RegistrationOption | undefined;
        international?: RegistrationOption | undefined;
        note?: string | undefined;
      }
    | undefined;
}

export interface RegistrationLink extends RegistrationOption {
  audience: 'local' | 'international';
  heading: string;
  priceLabel?: string | undefined;
}

export interface EditionView {
  statusLabel: string;
  isUpcoming: boolean;
  isCompleted: boolean;
  showDates: boolean;
  showCountdown: boolean;
  showCallForSpeakers: boolean;
  showRegistration: boolean;
  registrationLinks: RegistrationLink[];
  showAgenda: boolean;
  showSpeakers: boolean;
}

export const STAGE_LABELS: Record<EditionStage, string> = {
  announcement: 'Coming soon',
  'call-for-speakers': 'Call for speakers open',
  'registration-open': 'Registration open',
  'in-progress': 'Happening now',
  completed: 'Completed',
};

export function formatPrice(price: Price): string {
  const amount = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: Number.isInteger(price.amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(price.amount);
  return `${price.currency} ${amount}`;
}

const endOfDay = (d: Date) => d.getTime() + 24 * 60 * 60 * 1000 - 1;

export function getEditionView(
  edition: EditionInput,
  counts: { speakers: number; agendaItems: number },
  now: Date = new Date(),
): EditionView {
  const { stage } = edition;
  const isCompleted = stage === 'completed';
  const isUpcoming = !isCompleted && stage !== 'in-progress';

  const registrationLinks: RegistrationLink[] = [];
  if (stage === 'registration-open') {
    const { local, international } = edition.registration ?? {};
    if (local) {
      registrationLinks.push({
        ...local,
        audience: 'local',
        heading: 'Attendees in Sri Lanka',
        priceLabel: local.price ? formatPrice(local.price) : undefined,
      });
    }
    if (international) {
      registrationLinks.push({
        ...international,
        audience: 'international',
        heading: 'International attendees',
        priceLabel: international.price ? formatPrice(international.price) : undefined,
      });
    }
  }

  const cfs = edition.callForSpeakers;
  const cfsOpen =
    stage === 'call-for-speakers' &&
    !!cfs?.url &&
    (!cfs.deadline || endOfDay(cfs.deadline) >= now.getTime());

  return {
    statusLabel: STAGE_LABELS[stage],
    isUpcoming,
    isCompleted,
    showDates: !!edition.startDate,
    showCountdown: isUpcoming && !!edition.startDate && edition.startDate.getTime() > now.getTime(),
    showCallForSpeakers: cfsOpen,
    showRegistration: registrationLinks.length > 0,
    registrationLinks,
    showAgenda: counts.agendaItems > 0,
    showSpeakers: counts.speakers > 0,
  };
}
