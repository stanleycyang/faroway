import type { AffiliatePartnerId, AffiliateVertical } from '@faroway/constants';
import type { TravelerRequirements } from '@faroway/types';
import type { TripDay, Hotel } from './itineraryTypes';

export type TripEssentialKey = 'insurance' | 'esim' | 'carRental' | 'visa' | 'fx';

export interface ServerTripEssential {
  partner: AffiliatePartnerId;
  label: string;
  vertical: AffiliateVertical;
  url: string;
  configured: boolean;
  isSearchFallback: boolean;
  viaNetwork?: 'travelpayouts';
  disclosure: string;
}

export type TripEssentialsMap = Partial<Record<TripEssentialKey, ServerTripEssential>>;

export interface Trip {
  planNeedsRefresh?: boolean;
  id: string;
  destination: string;
  country: string;
  placeId?: string;
  startDate: string;
  endDate: string;
  travelers: number;
  travelerType: string;
  originCity?: string;
  originAirport?: string;
  flightConsent?: boolean;
  requirements?: TravelerRequirements | null;
  vibes: string[];
  budget?: string;
  days: TripDay[];
  hotel?: Hotel;
  essentials?: TripEssentialsMap;
  coverImage: string;
  createdAt: string;
  updatedAt?: string;
  status: 'draft' | 'planned' | 'active' | 'completed';
}

export interface TripInput {
  destination: string;
  country?: string;
  placeId?: string;
  startDate: string;
  endDate: string;
  travelers: number;
  travelerType: string;
  originCity?: string;
  originAirport?: string;
  flightConsent?: boolean;
  requirements?: TravelerRequirements | null;
  vibes: string[];
  budget?: string;
}
