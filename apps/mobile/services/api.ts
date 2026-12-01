/**
 * Faroway API Service
 * Centralized API client for the mobile app
 */

import {
  injectAffiliateSubId,
  isAllowedAffiliateUrl,
  normalizeAffiliatePartner,
  resolveAffiliatePartnerByUrl,
} from '@faroway/constants';
import { API_BASE_URL } from '../constants/api';
import { requestWithTimeout, RequestTimeoutError } from './request';
import { useUserStore } from '../stores/userStore';
import { buildTripUpdatePayload } from '../lib/offline/trip-payload';
import type { TripInput } from '../lib/tripTypes';
import type {
  TravelerRequirements,
  ApiResponse,
  Trip,
  UserProfile,
  TrackClickParams,
  TrackClickResponse,
  DestinationsResponse,
} from '@faroway/types';

// Re-export types for backward compatibility
export type {
  ApiResponse,
  Trip,
  UserProfile,
  TrackClickParams,
  TrackClickResponse,
  DestinationsResponse,
} from '@faroway/types';

// Auth token managed via Supabase SecureStore - this is an in-memory cache only.
// Do NOT persist this token to AsyncStorage or other insecure storage.
let authToken: string | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

export function getAuthToken(): string | null {
  return authToken;
}

/**
 * Base fetch wrapper with auth and error handling
 */
async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {},
  pinnedToken?: string
): Promise<ApiResponse<T>> {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    const requestToken = pinnedToken ?? authToken;
    if (requestToken) {
      headers['Authorization'] = `Bearer ${requestToken}`;
    }

    const { response, parsed } = await requestWithTimeout(
      `${API_BASE_URL}${endpoint}`,
      { ...options, headers },
      async (response) => ({ response, parsed: await parseApiResponseBody(response) })
    );

    if (!parsed.ok) {
      return {
        error: parsed.error,
        code: parsed.code,
      };
    }

    if (!response.ok) {
      const errorData = parsed.data as Record<string, unknown> | null;
      return {
        error: typeof errorData?.error === 'string' ? errorData.error : 'Request failed',
        code: typeof errorData?.code === 'string' ? errorData.code : 'UNKNOWN_ERROR',
      };
    }

    return { data: parsed.data as T };
  } catch (error) {
    if (error instanceof Error) {
      if (
        error instanceof RequestTimeoutError ||
        (error.name === 'AbortError' && !options.signal?.aborted)
      ) {
        return { error: 'Request timed out', code: 'TIMEOUT' };
      }
      return { error: error.message, code: 'NETWORK_ERROR' };
    }

    return { error: 'Unknown error occurred', code: 'UNKNOWN_ERROR' };
  }
}

async function parseApiResponseBody(
  response: Response
): Promise<{ ok: true; data: unknown } | { ok: false; error: string; code: string }> {
  try {
    if (typeof response.text === 'function') {
      const text = await response.text();
      if (!text.trim()) {
        return { ok: true, data: null };
      }
      return { ok: true, data: JSON.parse(text) };
    }

    // Test mocks and older React Native fetch shims may expose json() only.
    if (typeof response.json === 'function') {
      return { ok: true, data: await response.json() };
    }

    return { ok: true, data: null };
  } catch {
    return {
      ok: false,
      error: 'Invalid server response',
      code: 'INVALID_RESPONSE',
    };
  }
}

// ============================================
// User Profile APIs
// ============================================

export async function getUserProfile(sessionToken?: string): Promise<ApiResponse<UserProfile>> {
  return apiFetch<UserProfile>('/api/user/profile', {}, sessionToken);
}

export async function updateUserProfile(
  updates: {
    email?: string;
    subscription_tier?: string;
    display_name?: string;
    avatar_url?: string;
    preferences?: {
      vibes?: string[];
      budget?: string;
      travelerType?: string;
    };
    notification_settings?: Record<string, boolean>;
  },
  expectedUserId: string
): Promise<ApiResponse<UserProfile>> {
  return profileAccountRequest(expectedUserId, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

/** Editors must load canonical fields rather than save sign-in metadata defaults. */
export async function getVerifiedUserProfile(
  expectedUserId: string
): Promise<ApiResponse<UserProfile>> {
  return profileAccountRequest(expectedUserId, {});
}

async function profileAccountRequest(
  expectedUserId: string,
  options: RequestInit
): Promise<ApiResponse<UserProfile>> {
  const account = useUserStore.getState();
  const revision = account.accountRevision;
  const isCurrent = () => {
    const current = useUserStore.getState();
    return current.user?.id === expectedUserId && current.accountRevision === revision;
  };
  const changed = {
    error: 'Your account changed. Reopen your profile before saving.',
    code: 'AUTH_CHANGED',
  };
  if (!expectedUserId || account.user?.id !== expectedUserId) return changed;
  try {
    const { readTripSession } = await import('../lib/tripAccountScope');
    if (!isCurrent()) return changed;
    const { data, error } = await readTripSession();
    if (!isCurrent()) return changed;
    if (error) throw error;
    if (data.session?.user.id !== expectedUserId) return changed;
    let result = await apiFetch<UserProfile>(
      '/api/user/profile',
      options,
      data.session.access_token
    );
    if (!isCurrent()) return changed;
    // Retained native sessions can wake with an expired access token: refresh once and retry.
    if (result.code === 'UNAUTHORIZED') {
      let refreshTimer: ReturnType<typeof setTimeout> | undefined;
      try {
        const { supabase } = await import('../lib/supabase');
        const refreshed = await Promise.race([
          supabase.auth.refreshSession(),
          new Promise<never>((_, reject) => {
            refreshTimer = setTimeout(() => reject(new Error('Session refresh timed out')), 15_000);
          }),
        ]);
        if (!isCurrent()) return changed;
        if (
          !refreshed.error &&
          refreshed.data.session?.user.id === expectedUserId &&
          refreshed.data.session.access_token
        ) {
          result = await apiFetch<UserProfile>(
            '/api/user/profile',
            options,
            refreshed.data.session.access_token
          );
          if (!isCurrent()) return changed;
        }
      } catch {
        // Keep the original UNAUTHORIZED response if session refresh fails.
      } finally {
        if (refreshTimer) clearTimeout(refreshTimer);
      }
    }
    if (result.error) return result;
    if (result.data?.id !== expectedUserId)
      return {
        error: 'Your saved profile could not be verified. Reload it before making changes.',
        code: 'INVALID_RESPONSE',
      };
    return result;
  } catch {
    return isCurrent()
      ? {
          error:
            'Couldn’t verify your account. Your profile edits are kept. Check your connection and try again.',
          code: 'AUTH_VERIFICATION',
        }
      : changed;
  }
}

/**
 * Permanently delete the signed-in user's account and all owned data.
 * Caller is responsible for clearing local state and signing out.
 */
export async function deleteAccount(): Promise<ApiResponse<{ deleted: boolean }>> {
  return { error: 'Use the confirmed account deletion flow in Settings.' };
}

// ============================================
// Push Notification APIs
// ============================================

type PushTokenPlatform = 'ios' | 'android' | 'web' | 'unknown';

export async function registerPushToken(params: {
  token: string;
  revision?: number;
  platform?: PushTokenPlatform;
  consentVersion?: 'notifications-v2';
  deviceName?: string | null;
}): Promise<
  ApiResponse<{
    registered?: boolean;
    token?: string;
    platform?: PushTokenPlatform;
    deviceName?: string | null;
    updatedAt?: string;
    lastSeenAt?: string;
  }>
> {
  return apiFetch('/api/user/push-token', {
    method: 'POST',
    body: JSON.stringify({
      token: params.token,
      revision: params.revision ?? Date.now(),
      consentVersion: params.consentVersion ?? 'notifications-v2',
      platform: params.platform || 'unknown',
    }),
  });
}

export async function removePushToken(
  tokenOrParams?:
    | string
    | {
        token: string;
        revision?: number;
        platform?: PushTokenPlatform;
        consentVersion?: 'notifications-v2';
      }
): Promise<ApiResponse<{ deleted: boolean }>> {
  const params =
    typeof tokenOrParams === 'string'
      ? { token: tokenOrParams }
      : tokenOrParams && typeof tokenOrParams === 'object'
        ? tokenOrParams
        : undefined;
  return apiFetch('/api/user/push-token', {
    method: 'DELETE',
    body: JSON.stringify(
      params?.token
        ? {
            token: params.token,
            revision: params.revision ?? Date.now(),
            consentVersion: params.consentVersion ?? 'notifications-v2',
            platform: params.platform || 'unknown',
          }
        : {}
    ),
  });
}

// ============================================
// Affiliate URL allowlist
// ============================================

export { isAllowedAffiliateUrl };

// ============================================
// Trips APIs
// ============================================

export async function getTrips(): Promise<ApiResponse<{ trips: Trip[] }>> {
  return apiFetch<{ trips: Trip[] }>('/api/trips');
}

export async function getTrip(id: string): Promise<ApiResponse<{ trip: Trip }>> {
  return apiFetch<{ trip: Trip }>(`/api/trips/${encodeURIComponent(id)}`);
}

export async function createTrip(trip: {
  destination: string;
  startDate: string;
  endDate: string;
  travelers?: number;
  preferences?: {
    travelerType?: string;
    vibes?: string[];
    originCity?: string;
    originAirport?: string;
    requirements?: TravelerRequirements | null;
  };
}): Promise<ApiResponse<{ trip: Trip }>> {
  return apiFetch<{ trip: Trip }>('/api/trips', {
    method: 'POST',
    body: JSON.stringify({
      destination: trip.destination,
      start_date: trip.startDate,
      end_date: trip.endDate,
      travelers: trip.travelers || 2,
      preferences: trip.preferences,
    }),
  });
}

export async function updateTrip(
  id: string,
  updates: Partial<TripInput> & Partial<Trip>,
  expectedUpdatedAt?: string
): Promise<ApiResponse<{ trip: Trip }>> {
  const payload = buildTripUpdatePayload(updates, expectedUpdatedAt);
  return apiFetch<{ trip: Trip }>(`/api/trips/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function deleteTrip(id: string): Promise<ApiResponse<void>> {
  return apiFetch<void>(`/api/trips/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

// ============================================
// Trip Sharing APIs
// ============================================

export async function shareTrip(
  id: string,
  pinnedToken?: string
): Promise<ApiResponse<{ shareUrl: string; shareToken: string }>> {
  return apiFetch<{ shareUrl: string; shareToken: string }>(
    `/api/trips/${encodeURIComponent(id)}/share`,
    { method: 'POST', body: JSON.stringify({ publicConsent: true }) },
    pinnedToken
  );
}

export async function revokeTripShare(
  id: string,
  pinnedToken?: string
): Promise<ApiResponse<{ success: boolean }>> {
  return apiFetch<{ success: boolean }>(
    `/api/trips/${encodeURIComponent(id)}/share`,
    {
      method: 'DELETE',
    },
    pinnedToken
  );
}

// ============================================
// Destinations APIs
// ============================================

export async function getPopularDestinations(
  params: { limit?: number; offset?: number; tags?: string } = {}
): Promise<ApiResponse<DestinationsResponse>> {
  const query = new URLSearchParams();
  if (params.limit) query.set('limit', String(params.limit));
  if (params.offset) query.set('offset', String(params.offset));
  if (params.tags) query.set('tags', params.tags);
  const qs = query.toString();
  return apiFetch<DestinationsResponse>(`/api/destinations/popular${qs ? `?${qs}` : ''}`);
}

export async function getTrendingDestinations(
  params: { limit?: number; offset?: number } = {}
): Promise<ApiResponse<DestinationsResponse>> {
  const query = new URLSearchParams();
  if (params.limit) query.set('limit', String(params.limit));
  if (params.offset) query.set('offset', String(params.offset));
  const qs = query.toString();
  return apiFetch<DestinationsResponse>(`/api/destinations/trending${qs ? `?${qs}` : ''}`);
}

// ============================================
// Search APIs (lazily loaded from searchService)
// ============================================

export async function startSearch(
  ...args: Parameters<typeof import('./searchService').startSearch>
): ReturnType<typeof import('./searchService').startSearch> {
  const mod = await import('./searchService');
  return mod.startSearch(...args);
}

export async function getSearchStatus(
  ...args: Parameters<typeof import('./searchService').getSearchStatus>
): ReturnType<typeof import('./searchService').getSearchStatus> {
  const mod = await import('./searchService');
  return mod.getSearchStatus(...args);
}

export async function pollSearchStatus(
  ...args: Parameters<typeof import('./searchService').pollSearchStatus>
): ReturnType<typeof import('./searchService').pollSearchStatus> {
  const mod = await import('./searchService');
  return mod.pollSearchStatus(...args);
}

// ============================================
// Affiliate Tracking APIs
// ============================================

export async function trackAffiliateClick(
  params: TrackClickParams,
  pinnedToken?: string
): Promise<ApiResponse<TrackClickResponse>> {
  return apiFetch<TrackClickResponse>(
    '/api/track/click',
    {
      method: 'POST',
      body: JSON.stringify(params),
    },
    pinnedToken
  );
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TRACK_CLICK_TIMEOUT_MS = 2500;

function generateMobileClickId(): string {
  return `mob_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

async function resolveFreshAffiliateAuthToken(): Promise<string | undefined> {
  try {
    const mod = await import('../lib/supabase');
    const getSession = mod?.supabase?.auth?.getSession;
    if (typeof getSession !== 'function') {
      return authToken ?? undefined;
    }
    const { data, error } = await getSession();
    if (!error && data?.session?.access_token) {
      authToken = data.session.access_token;
      return data.session.access_token;
    }
  } catch {
    // Fall back to cached token or anonymous click tracking without blocking handoff.
  }
  return authToken ?? undefined;
}

/**
 * Track click and open the verified partner booking URL.
 * Falls back immediately to client-side partner-native subID attribution
 * if tracking fails or exceeds the short network timeout.
 */
export async function openAffiliateLink(
  params: TrackClickParams,
  openUrl: (url: string) => void | Promise<unknown>
): Promise<void> {
  if (!isAllowedAffiliateUrl(params.affiliateUrl)) {
    throw new Error('This partner link could not be verified.');
  }

  const trimmedClickId = params.clickId?.trim();
  const clickId =
    trimmedClickId && !trimmedClickId.startsWith('checkout-')
      ? trimmedClickId
      : generateMobileClickId();

  const partner =
    normalizeAffiliatePartner(params.affiliatePartner) ??
    resolveAffiliatePartnerByUrl(params.affiliateUrl) ??
    params.affiliatePartner;

  const hasValidPrice =
    typeof params.price === 'number' &&
    Number.isFinite(params.price) &&
    params.price >= 0 &&
    typeof params.currency === 'string' &&
    params.currency.trim().length > 0;

  const trackingPayload: TrackClickParams = {
    itemType: params.itemType,
    itemId: params.itemId,
    itemName: params.itemName,
    affiliatePartner: partner,
    affiliateUrl: params.affiliateUrl,
    clickId,
    ...(params.tripId && UUID_RE.test(params.tripId) ? { tripId: params.tripId } : {}),
    ...(hasValidPrice ? { price: params.price, currency: params.currency!.trim() } : {}),
    ...(params.source ? { source: params.source } : {}),
  };

  let trackedRedirectUrl: string | undefined;
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  try {
    const trackWithFreshSession = async () => {
      const freshToken = await resolveFreshAffiliateAuthToken();
      return trackAffiliateClick(trackingPayload, freshToken);
    };
    const result = await Promise.race([
      trackWithFreshSession(),
      new Promise<null>((resolve) => {
        timeoutId = setTimeout(() => resolve(null), TRACK_CLICK_TIMEOUT_MS);
      }),
    ]);
    if (result && 'data' in result && result.data?.redirectUrl) {
      trackedRedirectUrl = result.data.redirectUrl;
    }
  } catch {
    // Non-blocking: fall back to direct subID-injected partner URL below.
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }

  const targetUrl =
    trackedRedirectUrl && isAllowedAffiliateUrl(trackedRedirectUrl)
      ? trackedRedirectUrl
      : (injectAffiliateSubId(params.affiliateUrl, partner, clickId, {
          itemType: params.itemType,
        }) ?? params.affiliateUrl);

  if (!isAllowedAffiliateUrl(targetUrl)) {
    throw new Error('This partner link could not be verified.');
  }

  await Promise.resolve(openUrl(targetUrl));
}
