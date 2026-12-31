/**
 * The rules that decide what an edition page may show, tested for every stage.
 * This is what protects the live site from showing registration, pricing or a
 * countdown before the organizers have supplied approved information.
 */
import { expect, test } from '@playwright/test';
import { formatPrice, getEditionView, type EditionInput } from '../../src/lib/edition';

const NOW = new Date('2026-12-30T00:00:00Z');
const none = { speakers: 0, agendaItems: 0 };
const START = new Date('2027-02-15T00:00:00Z');

const registration = {
  local: { url: 'https://example.org/lk', price: { amount: 2000, currency: 'LKR' as const } },
  international: {
    url: 'https://example.org/intl',
    price: { amount: 10, currency: 'USD' as const },
  },
};

test.describe('announcement stage', () => {
  test('shows nothing that has not been approved', () => {
    const view = getEditionView({ stage: 'announcement' }, none, NOW);
    expect(view.statusLabel).toBe('Coming soon');
    expect(view.isUpcoming).toBe(true);
    expect(view.showDates).toBe(false);
    expect(view.showCountdown).toBe(false);
    expect(view.showRegistration).toBe(false);
    expect(view.registrationLinks).toEqual([]);
    expect(view.showCallForSpeakers).toBe(false);
    expect(view.showAgenda).toBe(false);
    expect(view.showSpeakers).toBe(false);
  });

  test('registration links stay hidden even if they were entered early', () => {
    const view = getEditionView({ stage: 'announcement', registration }, none, NOW);
    expect(view.showRegistration).toBe(false);
    expect(view.registrationLinks).toEqual([]);
  });

  test('countdown appears only once a future start date is confirmed', () => {
    expect(
      getEditionView({ stage: 'announcement', startDate: START }, none, NOW).showCountdown,
    ).toBe(true);
    expect(
      getEditionView(
        { stage: 'announcement', startDate: new Date('2026-01-01T00:00:00Z') },
        none,
        NOW,
      ).showCountdown,
    ).toBe(false);
  });
});

test.describe('call-for-speakers stage', () => {
  const edition: EditionInput = {
    stage: 'call-for-speakers',
    callForSpeakers: { url: 'https://example.org/cfs', deadline: new Date('2027-01-15T00:00:00Z') },
    registration,
  };

  test('shows the speaker call but not registration', () => {
    const view = getEditionView(edition, none, NOW);
    expect(view.statusLabel).toBe('Call for speakers open');
    expect(view.showCallForSpeakers).toBe(true);
    expect(view.showRegistration).toBe(false);
  });

  test('the speaker call closes after its deadline', () => {
    expect(
      getEditionView(edition, none, new Date('2027-01-15T18:00:00Z')).showCallForSpeakers,
    ).toBe(true);
    expect(
      getEditionView(edition, none, new Date('2027-01-16T00:00:01Z')).showCallForSpeakers,
    ).toBe(false);
  });
});

test.describe('registration-open stage', () => {
  test('offers separate local and international registration with LKR and USD prices', () => {
    const view = getEditionView(
      { stage: 'registration-open', startDate: START, registration },
      none,
      NOW,
    );
    expect(view.statusLabel).toBe('Registration open');
    expect(view.showRegistration).toBe(true);
    expect(view.registrationLinks.map((l) => [l.audience, l.url, l.priceLabel])).toEqual([
      ['local', 'https://example.org/lk', 'LKR 2,000'],
      ['international', 'https://example.org/intl', 'USD 10'],
    ]);
    expect(view.showCountdown).toBe(true);
  });

  test('shows only the links that were provided, and no price when none is set', () => {
    const view = getEditionView(
      {
        stage: 'registration-open',
        registration: { international: { url: 'https://example.org/intl' } },
      },
      none,
      NOW,
    );
    expect(view.registrationLinks).toHaveLength(1);
    expect(view.registrationLinks[0]!.audience).toBe('international');
    expect(view.registrationLinks[0]!.priceLabel).toBeUndefined();
  });
});

test.describe('in-progress and completed stages', () => {
  test('in-progress hides registration and countdown', () => {
    const view = getEditionView(
      { stage: 'in-progress', startDate: START, registration },
      none,
      NOW,
    );
    expect(view.statusLabel).toBe('Happening now');
    expect(view.isUpcoming).toBe(false);
    expect(view.showRegistration).toBe(false);
    expect(view.showCountdown).toBe(false);
  });

  test('completed hides registration, the speaker call and countdown', () => {
    const view = getEditionView(
      {
        stage: 'completed',
        startDate: START,
        registration,
        callForSpeakers: { url: 'https://example.org/cfs' },
      },
      { speakers: 14, agendaItems: 4 },
      NOW,
    );
    expect(view.statusLabel).toBe('Completed');
    expect(view.isCompleted).toBe(true);
    expect(view.showRegistration).toBe(false);
    expect(view.showCallForSpeakers).toBe(false);
    expect(view.showCountdown).toBe(false);
    expect(view.showSpeakers).toBe(true);
    expect(view.showAgenda).toBe(true);
  });
});

test('speakers and agenda appear only when confirmed entries exist', () => {
  expect(getEditionView({ stage: 'registration-open', registration }, none, NOW).showSpeakers).toBe(
    false,
  );
  const view = getEditionView(
    { stage: 'registration-open', registration },
    { speakers: 3, agendaItems: 6 },
    NOW,
  );
  expect(view.showSpeakers).toBe(true);
  expect(view.showAgenda).toBe(true);
});

test('prices are formatted per currency', () => {
  expect(formatPrice({ amount: 2000, currency: 'LKR' })).toBe('LKR 2,000');
  expect(formatPrice({ amount: 12.5, currency: 'USD' })).toBe('USD 12.50');
});
