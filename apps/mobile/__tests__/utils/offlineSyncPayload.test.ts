jest.mock('../../constants/api', () => ({ API_TIMEOUT: 90_000 }));
jest.mock('../../lib/offline/storage', () => ({
  offlineStorage: {},
}));

jest.mock('../../lib/offline/network', () => ({
  networkMonitor: {},
}));

jest.mock('../../lib/supabase', () => ({
  API_BASE_URL: 'http://localhost:3000',
  getAuthHeaders: jest.fn(),
}));

import { buildTripCreatePayload, buildTripUpdatePayload } from '../../lib/offline/sync';
import type { Trip } from '../../stores/tripStore';

describe('offline sync payloads', () => {
  const trip: Trip = {
    id: 'local_1',
    destination: 'Tokyo',
    country: 'Japan',
    startDate: '2026-06-01',
    endDate: '2026-06-05',
    travelers: 2,
    travelerType: 'couple',
    originCity: 'Los Angeles',
    originAirport: 'LAX',
    vibes: ['food', 'design'],
    budget: 'moderate',
    days: [],
    coverImage: 'https://example.com/tokyo.jpg',
    createdAt: '2026-05-01T00:00:00.000Z',
    status: 'draft',
  };

  it('retains the revision observed when edits were queued', () => {
    expect(
      buildTripUpdatePayload({ destination: 'Vienna', budget: 'luxury' }, '2026-10-03T00:00:00Z')
    ).toEqual({
      destination: 'Vienna',
      budget_tier: 'luxury',
      expectedUpdatedAt: '2026-10-03T00:00:00Z',
    });
  });

  it('serializes offline creates with backend field names', () => {
    expect(buildTripCreatePayload(trip)).toEqual({
      destination: 'Tokyo',
      start_date: '2026-06-01',
      end_date: '2026-06-05',
      travelers: 2,
      budget: 'moderate',
      preferences: {
        travelerType: 'couple',
        originCity: 'Los Angeles',
        originAirport: 'LAX',
        vibes: ['food', 'design'],
        budget: 'moderate',
      },
    });
  });

  it('serializes offline updates with backend field names', () => {
    expect(
      buildTripUpdatePayload({
        startDate: '2026-07-01',
        endDate: '2026-07-08',
        travelers: 3,
        travelerType: 'friends',
        vibes: ['nightlife'],
      })
    ).toEqual({
      start_date: '2026-07-01',
      end_date: '2026-07-08',
      travelers: 3,
      vibes: ['nightlife'],
      preferences: {
        travelerType: 'friends',
      },
    });
  });
});

const requirements = {
  allergies: ['severe peanut allergy'],
  dietaryPreferences: ['vegan'],
  accessibility: ['step_free_entrance' as const, 'accessible_restroom' as const],
  mobilityNotes: 'Wheelchair width 65 cm; no lifting; rest every 30 minutes.',
};

it('sends requirements with offline creates and updates, including deliberate removal', () => {
  const trip = { id: 'local-test', requirements } as Trip;
  expect(buildTripCreatePayload(trip).preferences).toMatchObject({ requirements });
  expect(buildTripUpdatePayload({ requirements })).toEqual({ preferences: { requirements } });
  expect(buildTripUpdatePayload({ requirements: null })).toEqual({
    preferences: { requirements: null },
  });
  expect(buildTripUpdatePayload({ destination: 'Paris' })).not.toHaveProperty('preferences');
});

it('preserves flightConsent and flightSearch preferences across offline create and update payloads', () => {
  const tripWithFlights: Trip = {
    id: 'local-flights',
    destination: 'Tokyo',
    country: 'Japan',
    startDate: '2026-06-01',
    endDate: '2026-06-05',
    travelers: 3,
    travelerType: 'friends',
    originCity: 'San Francisco',
    originAirport: 'sfo',
    flightConsent: true,
    vibes: ['food'],
    budget: 'moderate',
    days: [],
    coverImage: 'https://example.com/tokyo.jpg',
    createdAt: '2026-05-01T00:00:00.000Z',
    status: 'draft',
  };

  expect(buildTripCreatePayload(tripWithFlights).preferences).toMatchObject({
    originCity: 'San Francisco',
    originAirport: 'SFO',
    adults: 3,
    children: 0,
    flightSearch: {
      consentVersion: expect.any(String),
      childAges: [],
    },
  });

  expect(
    buildTripUpdatePayload({
      travelers: 2,
      originAirport: 'jfk',
      flightConsent: false,
    })
  ).toMatchObject({
    travelers: 2,
    preferences: {
      originAirport: 'JFK',
      flightSearch: null,
    },
  });
});
