import { useLocalCalendarDate } from '../../hooks/useLocalCalendarDate';
import { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { TripCard, Button } from '../../components/ui';
import { TripCardSkeleton } from '../../components/ui/LoadingSkeleton';
import { useTrips } from '../../hooks/useTrips';
import { useAuthContext } from '../../components/AuthProvider';
import { isRequestCanceled } from '../../lib/authProviders';
import { useTripStore } from '../../stores/tripStore';
import {
  colors,
  borderRadius,
  shadows,
  fontFamilies,
  fontWeightForPlatform,
  travel,
} from '../../constants/theme';
import { hapticFeedback } from '../../utils/haptics';
import { openSafeHttpsUrl } from '../../lib/openExternalUrl';
import { WEB_BASE_URL } from '../../constants/api';
import { formatTripDate, tripDurationDays } from '../../lib/tripDate';

import { tripDatePhase } from '@faroway/constants';

type FilterTab = 'all' | 'upcoming' | 'past';

// ─── Guest CTA (signed-out state) ──────────────────────────

function GuestTripsView() {
  const { signInWithGoogle, signInWithApple, loading } = useAuthContext();
  const router = useRouter();
  const { trips: localTrips } = useTripStore();
  const [authLoading, setAuthLoading] = useState(false);
  const authLockRef = useRef(false);

  const isLoading = loading || authLoading;

  const handleGoogleSignIn = async () => {
    if (authLockRef.current || isLoading) return;
    authLockRef.current = true;
    setAuthLoading(true);
    try {
      await signInWithGoogle();
      hapticFeedback.success();
    } catch (error: unknown) {
      if (!isRequestCanceled(error)) {
        const msg = error instanceof Error ? error.message : 'Please try again';
        Alert.alert('Sign In Failed', msg);
      }
    } finally {
      authLockRef.current = false;
      setAuthLoading(false);
    }
  };

  const handleAppleSignIn = async () => {
    if (authLockRef.current || isLoading) return;
    authLockRef.current = true;
    setAuthLoading(true);
    try {
      await signInWithApple();
      hapticFeedback.success();
    } catch (error: unknown) {
      const e = error as { code?: string; message?: string };
      if (e.code !== 'ERR_REQUEST_CANCELED') {
        Alert.alert('Sign In Failed', e.message || 'Please try again');
      }
    } finally {
      authLockRef.current = false;
      setAuthLoading(false);
    }
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.guestScrollContent}
    >
      {/* Hero */}
      <View style={styles.heroSection}>
        <View style={styles.heroIconContainer} accessible={false}>
          <LinearGradient colors={[colors.primary[50], '#fff']} style={styles.heroIconGradient}>
            <Ionicons name="airplane" size={48} color={colors.action.primary} />
          </LinearGradient>
        </View>

        <Text style={styles.heroTitle}>Sign in to save your trips</Text>
        <Text style={styles.heroSubtitle}>
          {localTrips.length > 0
            ? `Keep ${localTrips.length} trip${localTrips.length > 1 ? 's' : ''} backed up and ready on every device.`
            : 'Keep every itinerary backed up and ready on all your devices.'}
        </Text>
      </View>

      {localTrips.length > 0 ? (
        <View style={{ marginBottom: 8 }}>
          <Text
            accessibilityRole="header"
            style={{ fontSize: 18, fontWeight: '700', color: '#0f172a', marginBottom: 12 }}
          >
            On this device
          </Text>
          {localTrips.map((trip) => {
            const first = formatTripDate(trip.startDate, { month: 'short', day: 'numeric' });
            const last = formatTripDate(trip.endDate, {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });
            const dates =
              first === 'Date unavailable' || last === 'Date unavailable'
                ? 'Travel dates unavailable'
                : `${first} - ${last}`;
            return (
              <TripCard
                key={trip.id}
                destination={trip.destination}
                country={trip.country}
                dates={dates}
                image={trip.coverImage}
                status={trip.status}
                daysCount={tripDurationDays(trip.startDate, trip.endDate)}
                onPress={() => {
                  hapticFeedback.light();
                  router.push(`/trip/${trip.id}`);
                }}
              />
            );
          })}
        </View>
      ) : null}

      {/* Sign-in buttons */}
      {isLoading ? (
        <ActivityIndicator
          size="small"
          color={colors.action.primary}
          style={{ marginVertical: 20 }}
        />
      ) : (
        <View style={styles.authButtons}>
          <TouchableOpacity
            style={styles.socialButton}
            onPress={handleGoogleSignIn}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Continue with Google"
          >
            <Ionicons name="logo-google" size={20} color="#DB4437" />
            <Text style={styles.socialButtonText}>Continue with Google</Text>
          </TouchableOpacity>

          {Platform.OS === 'ios' && (
            <TouchableOpacity
              style={[styles.socialButton, styles.appleButton]}
              onPress={handleAppleSignIn}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Continue with Apple"
            >
              <Ionicons name="logo-apple" size={20} color="#fff" />
              <Text style={[styles.socialButtonText, styles.appleButtonText]}>
                Continue with Apple
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      <Text style={styles.termsText}>
        By continuing, you agree to our{' '}
        <Text
          style={styles.termsLink}
          onPress={() => void openSafeHttpsUrl(`${WEB_BASE_URL}/terms`)}
          accessibilityRole="link"
        >
          Terms
        </Text>{' '}
        and{' '}
        <Text
          style={styles.termsLink}
          onPress={() => void openSafeHttpsUrl(`${WEB_BASE_URL}/privacy`)}
          accessibilityRole="link"
        >
          Privacy Policy
        </Text>
        .
      </Text>

      <View style={styles.exploreCta}>
        <Button
          title="Start planning"
          onPress={() => router.push('/create')}
          size="md"
          variant="outline"
          style={styles.exploreButton}
          accessibilityHint="Choose a destination and dates before signing in to generate"
        />
      </View>
    </ScrollView>
  );
}

// ─── Authenticated trips list ──────────────────────────

function AuthenticatedTripsView() {
  const router = useRouter();
  const { trips, loading, error, fetchTrips } = useTrips();
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [refreshing, setRefreshing] = useState(false);
  const [initialLoad, setInitialLoad] = useState(true);

  useEffect(() => {
    fetchTrips().finally(() => setInitialLoad(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchTrips();
    setRefreshing(false);
  }, [fetchTrips]);

  const filterTabs: { id: FilterTab; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'upcoming', label: 'Upcoming' },
    { id: 'past', label: 'Past' },
  ];

  const today = useLocalCalendarDate();
  const filteredTrips = trips.filter((trip) => {
    if (activeTab === 'all') return true;
    const phase = tripDatePhase(trip.startDate, trip.endDate, today);
    if (activeTab === 'upcoming') {
      return phase === 'upcoming' || phase === 'in-progress';
    }
    return phase === activeTab;
  });

  const formatDateRange = (start: string, end: string) => {
    const first = formatTripDate(start, { month: 'short', day: 'numeric' });
    const last = formatTripDate(end, { month: 'short', day: 'numeric', year: 'numeric' });
    return first === 'Date unavailable' || last === 'Date unavailable'
      ? 'Travel dates unavailable'
      : `${first} - ${last}`;
  };

  const handleTripPress = (tripId: string) => {
    hapticFeedback.light();
    router.push(`/trip/${tripId}`);
  };

  return (
    <>
      {/* Filter Tabs */}
      <View style={styles.tabContainer}>
        {filterTabs.map((tab) => (
          <TouchableOpacity
            key={tab.id}
            style={[styles.tab, activeTab === tab.id && styles.tabActive]}
            onPress={() => {
              hapticFeedback.selection();
              setActiveTab(tab.id);
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === tab.id }}
            accessibilityLabel={`${tab.label} trips`}
          >
            <Text style={[styles.tabText, activeTab === tab.id && styles.tabTextActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary[500]}
          />
        }
      >
        {error && !loading && (
          <TouchableOpacity
            style={styles.errorBanner}
            onPress={onRefresh}
            accessibilityRole="button"
            accessibilityLabel={`${error}. Retry loading trips`}
          >
            <Ionicons name="alert-circle-outline" size={18} color="#dc2626" />
            <Text style={styles.errorText}>{error}</Text>
            <Text style={styles.errorRetry}>Tap to retry</Text>
          </TouchableOpacity>
        )}

        {initialLoad && loading ? (
          <View
            style={styles.skeletonList}
            accessibilityRole="progressbar"
            accessibilityLabel="Loading trips"
          >
            <TripCardSkeleton />
            <TripCardSkeleton />
            <TripCardSkeleton />
          </View>
        ) : error && trips.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateTitle}>Your trips couldn’t load</Text>
            <Text style={styles.emptyStateSubtitle}>
              We couldn’t confirm your saved trips. Check your connection and try again.
            </Text>
            <Button
              title="Try again"
              onPress={() => void onRefresh()}
              size="md"
              style={styles.emptyStateButton}
            />
          </View>
        ) : trips.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyStateIcon}>
              <Ionicons name="airplane-outline" size={48} color={colors.surface[600]} />
            </View>
            <Text style={styles.emptyStateTitle}>No trips yet</Text>
            <Text style={styles.emptyStateSubtitle}>
              Your next adventure starts with a place. We’ll help you bring the days together.
            </Text>
            <Button
              title="Create Your First Trip"
              onPress={() => router.push('/create')}
              size="lg"
              style={styles.emptyStateButton}
            />
          </View>
        ) : (
          <>
            {filteredTrips.length === 0 ? (
              <View style={styles.noResults}>
                <Text style={styles.noResultsText}>
                  No {activeTab === 'upcoming' ? 'upcoming' : 'past'} trips
                </Text>
                <View style={styles.noResultsActions}>
                  <Button
                    title="Show all trips"
                    onPress={() => {
                      hapticFeedback.selection();
                      setActiveTab('all');
                    }}
                    variant="outline"
                    size="md"
                  />
                  <Button
                    title="Plan a new trip"
                    onPress={() => router.push('/create')}
                    size="md"
                  />
                </View>
              </View>
            ) : (
              filteredTrips.map((trip) => (
                <TripCard
                  key={trip.id}
                  destination={trip.destination}
                  country={trip.country}
                  dates={formatDateRange(trip.startDate, trip.endDate)}
                  image={trip.coverImage}
                  status={trip.status}
                  daysCount={tripDurationDays(trip.startDate, trip.endDate)}
                  onPress={() => handleTripPress(trip.id)}
                />
              ))
            )}
          </>
        )}
      </ScrollView>
    </>
  );
}

// ─── Main screen ──────────────────────────

export default function TripsScreen() {
  const router = useRouter();
  const { isAuthenticated } = useAuthContext();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle} accessibilityRole="header">
          My Trips
        </Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/create')}
          accessibilityRole="button"
          accessibilityLabel="Plan a new trip"
        >
          <Ionicons name="add" size={24} color={colors.action.primary} />
        </TouchableOpacity>
      </View>

      {isAuthenticated ? <AuthenticatedTripsView /> : <GuestTripsView />}

      {/* Thumb-zone Plan Trip CTA */}
      <TouchableOpacity
        style={styles.planTripFab}
        onPress={() => {
          hapticFeedback.medium();
          router.push('/create');
        }}
        activeOpacity={0.9}
        accessibilityRole="button"
        accessibilityLabel="Plan Trip"
        accessibilityHint="Opens the AI trip planner"
      >
        <Ionicons name="add-circle-outline" size={20} color="#FFFFFF" />
        <Text style={styles.planTripFabText}>Plan Trip</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: travel.paperBg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 16,
  },
  headerTitle: {
    fontFamily: fontFamilies.display,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: fontWeightForPlatform('700'),
    color: '#0f172a',
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFF5F4',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // ─── Guest / Signed-Out ──────────
  guestScrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 88,
  },
  heroSection: {
    alignItems: 'center',
    paddingTop: 16,
    paddingBottom: 8,
  },
  heroIconContainer: {
    marginBottom: 24,
  },
  heroIconGradient: {
    width: 88,
    height: 88,
    borderRadius: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroTitle: {
    fontFamily: fontFamilies.display,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: fontWeightForPlatform('700'),
    color: '#0f172a',
    textAlign: 'center',
    marginBottom: 12,
  },
  heroSubtitle: {
    fontSize: 15,
    color: '#475569',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 8,
  },
  authButtons: {
    gap: 10,
    marginTop: 24,
    marginBottom: 12,
  },
  termsText: {
    fontSize: 12,
    color: travel.muted,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 24,
  },
  termsLink: {
    color: colors.action.primary,
    textDecorationLine: 'underline',
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8fafc',
    paddingVertical: 14,
    borderRadius: borderRadius.lg,
    gap: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  appleButton: {
    backgroundColor: '#000',
    borderColor: 'rgba(255,255,255,0.15)',
  },
  socialButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0f172a',
  },
  appleButtonText: {
    color: '#fff',
  },
  exploreCta: {
    alignItems: 'center',
    paddingBottom: 16,
  },
  exploreButton: {
    minWidth: 160,
  },

  // ─── Authenticated ──────────
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    marginBottom: 24,
    gap: 8,
  },
  tab: {
    minHeight: 44,
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: borderRadius.full,
    backgroundColor: '#f1f5f9',
  },
  tabActive: {
    backgroundColor: colors.action.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.surface[600],
  },
  tabTextActive: {
    color: '#fff',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 88,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyStateIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyStateTitle: {
    fontFamily: fontFamilies.display,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: fontWeightForPlatform('700'),
    color: '#0f172a',
    marginBottom: 12,
    textAlign: 'center',
  },
  emptyStateSubtitle: {
    fontSize: 16,
    color: '#475569',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  emptyStateButton: {
    minWidth: 220,
  },
  noResults: {
    paddingVertical: 48,
    alignItems: 'center',
    gap: 16,
  },
  noResultsText: {
    fontSize: 16,
    color: travel.muted,
  },
  noResultsActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
  },
  skeletonList: {
    paddingTop: 4,
    gap: 8,
  },
  loadingContainer: {
    paddingVertical: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef2f2',
    borderRadius: borderRadius.lg,
    padding: 12,
    marginBottom: 16,
    gap: 8,
  },
  errorText: {
    flex: 1,
    fontSize: 14,
    color: '#dc2626',
  },
  errorRetry: {
    fontSize: 13,
    fontWeight: '600',
    color: '#dc2626',
  },
  planTripFab: {
    position: 'absolute',
    right: 20,
    bottom: 16,
    minHeight: 48,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: borderRadius.full,
    backgroundColor: colors.action.primary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    ...shadows.lg,
  },
  planTripFabText: {
    fontFamily: fontFamilies.sansBold,
    fontSize: 15,
    fontWeight: fontWeightForPlatform('700'),
    color: '#FFFFFF',
  },
});
