import { usableDestinationImages } from '../../lib/destinationCatalog';
import { TravelImage } from '../../components/ui/TravelImage';
import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Animated,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { PlacesAutocomplete, DestinationCard } from '../../components/ui';
import { popularDestinations, IMAGE_PATHS, getImageUrl } from '@faroway/constants';
import { getPopularDestinations, getTrendingDestinations } from '../../services/api';
import type { DestinationInfo } from '@faroway/types';
import { useTripStore } from '../../stores/tripStore';
import { useUserStore } from '../../stores/userStore';
import { colors, borderRadius, shadows, fontFamilies } from '../../constants/theme';
import { hapticFeedback } from '../../utils/haptics';
import { useReduceMotion } from '../../hooks/useReduceMotion';
import { USE_NATIVE_DRIVER } from '../../lib/animation';
import { useFontScaleEpoch } from '../../lib/fontScaleEpoch';

const INSPIRATIONS = [
  { icon: 'sunny-outline' as const, text: 'Beach getaway', slug: 'beach-getaway' },
  { icon: 'trail-sign-outline' as const, text: 'Mountain escape', slug: 'mountain-escape' },
  { icon: 'restaurant-outline' as const, text: 'Foodie adventure', slug: 'foodie-adventure' },
  { icon: 'color-palette-outline' as const, text: 'Art & culture', slug: 'art-and-culture' },
  { icon: 'musical-notes-outline' as const, text: 'Party weekend', slug: 'party-weekend' },
  { icon: 'heart-outline' as const, text: 'Romantic trip', slug: 'romantic-trip' },
];

export default function ExploreScreen() {
  const router = useRouter();
  const hasTrips = useTripStore((state) => state.trips.length > 0);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const reduceMotion = useReduceMotion();
  const { width } = useWindowDimensions();
  const fontScaleEpoch = useFontScaleEpoch();
  const [greeting, setGreeting] = useState('');
  const [apiPopular, setApiPopular] = useState<DestinationInfo[] | null>(null);
  const [apiTrending, setApiTrending] = useState<DestinationInfo[] | null>(null);
  const [showCollectionNotice, setShowCollectionNotice] = useState(false);

  // Animation
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;
  const scrollY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Set greeting based on time
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 17) setGreeting('Good afternoon');
    else setGreeting('Good evening');

    if (reduceMotion) {
      fadeAnim.setValue(1);
      slideAnim.setValue(0);
      return;
    }

    // Animate in
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
  }, [fadeAnim, slideAnim, reduceMotion]);

  // Fetch destinations from API (swap in when ready, hardcoded shows immediately)
  useEffect(() => {
    getPopularDestinations({ limit: 5 })
      .then((res) => {
        if (res.data?.destinations) {
          const destinations = usableDestinationImages(res.data.destinations, popularDestinations);
          setApiPopular(destinations.length ? destinations : null);
          setShowCollectionNotice(destinations.length === 0);
        }
      })
      .catch(() => {
        // Network failure — hardcoded popularDestinations remain visible
      });
    getTrendingDestinations({ limit: 4 })
      .then((res) => {
        if (res.data?.destinations) {
          const destinations = usableDestinationImages(res.data.destinations, popularDestinations);
          setApiTrending(destinations.length ? destinations : null);
        }
      })
      .catch(() => {
        // Network failure — section simply stays hidden (no trending fallback data)
      });
  }, []);

  const handleDestinationPress = (name: string, country: string) => {
    hapticFeedback.light();
    router.push({
      pathname: '/create',
      params: { destination: name, country },
    });
  };

  const handleCreateTrip = () => {
    hapticFeedback.medium();
    router.push('/create');
  };

  const handleInspirationPress = (slug: string) => {
    hapticFeedback.light();
    router.push(`/inspiration/${slug}`);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Animated.ScrollView
        key={fontScaleEpoch}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
          useNativeDriver: USE_NATIVE_DRIVER,
        })}
        scrollEventThrottle={16}
      >
        {/* Header */}
        <Animated.View
          style={[styles.header, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
        >
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={styles.greeting}>{greeting}</Text>
            <Text style={styles.headerTitle} accessibilityRole="header">
              {hasTrips ? 'Where to next?' : 'Where would you go?'}
            </Text>
          </View>
          {isAuthenticated && (
            <TouchableOpacity
              style={styles.notificationButton}
              onPress={() => router.push('/profile/notifications')}
              accessibilityRole="button"
              accessibilityLabel="Notification settings"
            >
              <Ionicons name="notifications-outline" size={24} color={'#475569'} />
            </TouchableOpacity>
          )}
        </Animated.View>

        {/* Search */}
        <View style={styles.searchSection}>
          <PlacesAutocomplete
            onSelect={(city, country, placeId) => {
              hapticFeedback.light();
              router.push({
                pathname: '/create',
                params: {
                  destination: city,
                  country,
                  ...(placeId ? { placeId } : {}),
                },
              });
            }}
          />
        </View>

        {/* Hero Card - Main CTA */}
        <TouchableOpacity
          onPress={handleCreateTrip}
          activeOpacity={0.95}
          accessibilityRole="button"
          accessibilityLabel="Create your trip"
          accessibilityHint="Starts the AI trip planning flow"
        >
          <View style={styles.heroCard}>
            <TravelImage
              source={{ uri: getImageUrl(IMAGE_PATHS.destinations.lisbon) }}
              style={StyleSheet.absoluteFill}
            />
            <LinearGradient
              colors={['rgba(20,61,70,0.45)', 'rgba(20,61,70,0.92)']}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.heroContent}>
              <Text style={styles.heroTitle}>Your next trip, your way.</Text>
              <Text style={styles.heroSubtitle}>A day-by-day plan around what you love.</Text>
              <View style={styles.heroButton}>
                <Text style={styles.heroButtonText}>Create your trip</Text>
                <Ionicons name="add" size={20} color={colors.action.primary} />
              </View>
            </View>
          </View>
        </TouchableOpacity>

        {/* Quick Inspirations */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Looking for inspiration?</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.inspirationsContainer}
          >
            {INSPIRATIONS.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={styles.inspirationChip}
                onPress={() => handleInspirationPress(item.slug)}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={item.text}
              >
                <Ionicons
                  name={item.icon}
                  size={20}
                  color={colors.action.primary}
                  accessible={false}
                />
                <Text style={styles.inspirationText}>{item.text}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {showCollectionNotice && (
          <Text
            style={{
              paddingHorizontal: 24,
              color: '#475D61',
              fontSize: 14,
              lineHeight: 20,
              marginBottom: 12,
            }}
          >
            Showing our destination collection.
          </Text>
        )}
        {/* Places to fall in love with */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, styles.sectionHeaderTitle]}>
              Places to fall in love with
            </Text>
            <TouchableOpacity
              style={styles.sectionHeaderAction}
              onPress={handleCreateTrip}
              accessibilityRole="button"
              accessibilityLabel="Find a place"
              accessibilityHint="Opens the trip planner"
            >
              <Text style={styles.seeAllButton}>Find a place</Text>
            </TouchableOpacity>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalScroll}
            decelerationRate="fast"
            snapToInterval={width * 0.7 + 16}
          >
            {(apiPopular ?? popularDestinations.slice(0, 5)).map((destination) => (
              <View key={destination.id} style={{ width: width * 0.7 }}>
                <DestinationCard
                  name={destination.name}
                  country={destination.country}
                  image={destination.image}
                  description={destination.description}
                  tags={destination.tags}
                  onPress={() => handleDestinationPress(destination.name, destination.country)}
                />
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Trending This Season */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>More places to explore</Text>
          <View style={styles.trendingGrid}>
            {(apiTrending ?? popularDestinations.slice(5, 9)).map((destination) => (
              <TouchableOpacity
                key={destination.id}
                style={[styles.trendingCard, { width: (width - 60) / 2 }]}
                onPress={() => handleDestinationPress(destination.name, destination.country)}
                activeOpacity={0.9}
                accessibilityRole="button"
                accessibilityLabel={`${destination.name}, ${destination.country}`}
                accessibilityHint="Starts trip planning for this destination"
              >
                <LinearGradient
                  colors={['#284D57', '#142D3B']}
                  style={StyleSheet.absoluteFill}
                  accessible={false}
                />
                <TravelImage
                  source={{ uri: destination.image }}
                  style={styles.trendingImage}
                  accessible={false}
                />
                <LinearGradient
                  colors={['transparent', 'rgba(0,0,0,0.7)']}
                  style={styles.trendingGradient}
                />
                <View style={styles.trendingContent}>
                  <Text style={styles.trendingName}>{destination.name}</Text>
                  <Text style={styles.trendingCountry}>{destination.country}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Bottom padding */}
        <View style={{ height: 88 }} />
      </Animated.ScrollView>

      {/* Thumb-zone Plan Trip CTA */}
      <TouchableOpacity
        style={styles.planTripFab}
        onPress={handleCreateTrip}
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  scrollContent: {
    paddingTop: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  greeting: {
    fontSize: 14,
    color: '#475569',
    marginBottom: 4,
  },
  headerTitle: {
    fontFamily: fontFamilies.display,
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.7,
    fontWeight: '700',
    color: '#0f172a',
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  searchSection: {
    paddingHorizontal: 24,
    marginBottom: 24,
    zIndex: 50,
  },
  heroCard: {
    marginHorizontal: 24,
    borderRadius: borderRadius.xl,
    padding: 24,
    marginBottom: 24,
    overflow: 'hidden',
    minHeight: 240,
    justifyContent: 'flex-end',
  },
  heroContent: {
    position: 'relative',
    zIndex: 1,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: borderRadius.full,
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  heroBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#fff',
  },
  heroTitle: {
    fontFamily: fontFamilies.display,
    fontSize: 26,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.85)',
    lineHeight: 22,
    marginBottom: 20,
  },
  heroButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#fff',
    paddingVertical: 14,
    borderRadius: borderRadius.lg,
    marginBottom: 16,
  },
  heroButtonText: {
    fontFamily: fontFamilies.sansBold,
    fontSize: 16,
    fontWeight: '700',
    color: colors.action.primary,
  },
  heroFeatures: {
    flexDirection: 'row',
    gap: 20,
  },
  heroFeature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroFeatureText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '500',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 16,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0f172a',
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  sectionHeaderTitle: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 200,
    paddingHorizontal: 0,
    marginBottom: 0,
  },
  sectionHeaderAction: {
    minHeight: 44,
    minWidth: 44,
    justifyContent: 'center',
  },
  seeAllButton: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.action.primary,
  },
  inspirationsContainer: {
    paddingHorizontal: 24,
    gap: 10,
  },
  inspirationChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  inspirationText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },
  horizontalScroll: {
    paddingHorizontal: 24,
    gap: 16,
  },
  trendingGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 24,
    gap: 12,
  },
  trendingCard: {
    height: 140,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    ...shadows.sm,
  },
  trendingImage: {
    width: '100%',
    height: '100%',
  },
  trendingGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
  },
  trendingContent: {
    position: 'absolute',
    bottom: 12,
    left: 12,
  },
  trendingName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  trendingCountry: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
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
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
