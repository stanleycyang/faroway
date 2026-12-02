import { isTimingNote, proposedVisitNote } from '@faroway/types';
import { TravelImage } from '../../components/ui/TravelImage';
import { travelerRequirementLines } from '../../lib/travelerRequirements';
import { transformItineraryDays } from '../../lib/itineraryNormalization';
import { ProposedTiming } from '../../components/ProposedTiming';
import { VenueSourceNotice } from '../../components/VenueSourceNotice';
import { VenuePhotoCredit } from '../../components/VenuePhotoCredit';
import { venuePhotoSource } from '../../lib/venuePhotoAssets';
import { DiningReviewOptions } from '../../components/DiningReviewOptions';
import { AFFILIATE_DISCLOSURE_SHORT, flightQuoteIsCurrent } from '@faroway/constants';
import { formatKnownPrice, summarizeTripCosts } from '../../lib/tripCost';
import React, {
  useEffect,
  useState,
  useRef,
  useMemo,
  useCallback,
  createContext,
  useContext,
} from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Animated,
  RefreshControl,
  ActivityIndicator,
  Share,
  Alert,
  Modal,
  FlatList,
  Linking,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
const useOptionalSafeAreaInsets =
  typeof useSafeAreaInsets === 'function'
    ? useSafeAreaInsets
    : () => ({ top: 0, right: 0, bottom: 0, left: 0 });
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as WebBrowser from 'expo-web-browser';
import { Button, VibeChips } from '../../components/ui';
import { ActivityCardSkeleton, Skeleton } from '../../components/ui/LoadingSkeleton';
import { useTripStore, TripActivity, Activity } from '../../stores/tripStore';
import { usePromptStore } from '../../stores/promptStore';
import { useAuthContext } from '../../components/AuthProvider';
import { AuthGate } from '../../components/AuthGate';
import { RatingPrompt } from '../../components/RatingPrompt';
import { shareOwnedTrip, revokeOwnedTripShare } from '../../lib/tripSharing';
import { useUserStore } from '../../stores/userStore';
import {
  colors,
  borderRadius,
  shadows,
  fontFamilies,
  fontWeightForPlatform,
  bookingButtons,
  travel,
} from '../../constants/theme';
import { WEB_BASE_URL } from '../../constants/api';
import { hapticFeedback } from '../../utils/haptics';
import { useTrips } from '../../hooks/useTrips';
import { useReduceMotion } from '../../hooks/useReduceMotion';
import { USE_NATIVE_DRIVER } from '../../lib/animation';
import { reviewSavedTripBooking } from '../../lib/savedTripBooking';
import { isAllowedAffiliateUrl, openAffiliateLink } from '../../services/api';
import {
  formatAffiliatePartnerName,
  getBookableItemContextLabel,
  itemTypeForAffiliateActivityType,
  itemTypeForAffiliatePartner,
  resolveAffiliatePartnerForItem,
  resolveTripEssentials,
  type ConfirmAffiliateOpenParams,
  type TripEssentialOption,
} from '../../lib/affiliateCheckout';
import { AffiliateHandoffSheet } from '../../components/trip/AffiliateHandoffSheet';
import { formatTripDate, formatTripTime } from '../../lib/tripDate';
import { collectBookingOptions } from '../../lib/bookingOptions';
import { selectTripDetail } from '../../lib/tripSummary';
import { OnTripCompanionCard } from '../../components/trip/OnTripCompanionCard';
import { TripRemixSheet } from '../../components/trip/TripRemixSheet';
import {
  buildAppleMapsDayRouteUrl,
  buildGoogleMapsDayRouteUrl,
  explainMobileStop,
  shiftDaySchedule,
  summarizeDayRoute,
  type CopilotActionType,
} from '../../lib/tripCompanion';
import type { TripDay } from '../../lib/itineraryTypes';
import { openInAppBrowserWithFallback, openSafeHttpsUrl } from '../../lib/openExternalUrl';
import { logger } from '../../lib/logger';

interface BookingHandoffContextValue {
  tripId: string | undefined;
  openingHandoff: boolean;
  startHandoff: (params: ConfirmAffiliateOpenParams) => void;
  confirmHandoff: (params: ConfirmAffiliateOpenParams) => Promise<boolean>;
  fallbackReview: () => void;
}

const BookingHandoffContext = createContext<BookingHandoffContextValue>({
  tripId: undefined,
  openingHandoff: false,
  startHandoff: () => undefined,
  confirmHandoff: async () => false,
  fallbackReview: () => undefined,
});

const useBookingHandoff = () => useContext(BookingHandoffContext);

const HEADER_HEIGHT = 300;

/**
 * Helper function to open URLs using expo-web-browser with Linking.openURL fallback
 * when WebBrowser reports `{ type: 'locked' }` or Android lacks Custom Tabs.
 */
const openURL = async (url: string) => {
  await openInAppBrowserWithFallback(url, {
    presentationStyle: WebBrowser.WebBrowserPresentationStyle?.AUTOMATIC,
    controlsColor: colors.action.primary,
  });
};

interface ActivityCardProps {
  activity: TripActivity;
  rationale?: string[];
  shiftedTime?: string;
}

function ActivityCard({ activity, rationale, shiftedTime }: ActivityCardProps) {
  const visitNote = proposedVisitNote(activity.proposedVisitType);
  const { tripId, startHandoff, fallbackReview } = useBookingHandoff();
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'restaurant':
        return 'restaurant';
      case 'transport':
        return 'car';
      case 'accommodation':
        return 'bed';
      case 'attraction':
        return 'camera';
      case 'experience':
        return 'sparkles';
      default:
        return 'location';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'restaurant':
        return '#C03A31';
      case 'transport':
        return '#143D46';
      case 'accommodation':
        return '#6D28D9';
      case 'attraction':
        return '#B45309';
      case 'experience':
        return '#0F766E';
      default:
        return colors.action.primary;
    }
  };

  const resolvedPartner = resolveAffiliatePartnerForItem(
    activity.bookingUrl,
    activity.affiliatePartner
  );
  const partnerLabel =
    resolvedPartner && resolvedPartner !== 'partner'
      ? formatAffiliatePartnerName(resolvedPartner)
      : undefined;

  const handleBooking = () => {
    if (!activity.bookingUrl) return;
    if (!isAllowedAffiliateUrl(activity.bookingUrl)) {
      fallbackReview();
      return;
    }
    startHandoff({
      itemType: itemTypeForAffiliateActivityType(activity.type),
      itemId: activity.id,
      itemName: activity.title,
      affiliatePartner: resolvedPartner,
      affiliateUrl: activity.bookingUrl,
      tripId,
      price: activity.estimatedCost?.amount,
      currency: activity.estimatedCost?.currency,
      priceLabel: activity.price,
      cancellationLabel: activity.freeCancellation
        ? 'Free cancellation may apply — confirm exact terms with the partner.'
        : undefined,
      source: 'itinerary',
    });
  };

  return (
    <View style={styles.activityCard}>
      <View style={styles.activityTime}>
        <Text style={styles.activityTimeText}>{shiftedTime || activity.time}</Text>
        <View style={[styles.activityDot, { backgroundColor: getTypeColor(activity.type) }]} />
        <View style={styles.activityLine} />
      </View>
      <View style={styles.activityContent}>
        {/* Activity Image */}
        {activity.image && (
          <TravelImage
            source={venuePhotoSource(activity.image)}
            style={styles.activityImage}
            accessible={false}
          />
        )}
        {activity.image && activity.imageCredit && (
          <VenuePhotoCredit credit={activity.imageCredit} />
        )}
        <View style={styles.activityHeader}>
          <View
            style={[
              styles.activityTypeIcon,
              { backgroundColor: `${getTypeColor(activity.type)}15` },
            ]}
          >
            <Ionicons
              name={getTypeIcon(activity.type) as React.ComponentProps<typeof Ionicons>['name']}
              size={16}
              color={getTypeColor(activity.type)}
            />
          </View>
          <View style={styles.activityInfo}>
            <Text style={styles.activityTitle}>{activity.title}</Text>
            {activity.duration ? (
              <Text style={styles.activityDuration}>{activity.duration}</Text>
            ) : null}
          </View>
          {activity.price && <Text style={styles.activityPrice}>{activity.price}</Text>}
        </View>
        <Text style={styles.activityDescription}>{activity.description}</Text>
        {rationale && rationale.length > 0 && (
          <View style={styles.rationaleRow}>
            {rationale.map((reason) => (
              <View key={reason} style={styles.rationalePill}>
                <Ionicons name="sparkles-outline" size={12} color="#0F766E" />
                <Text style={styles.rationaleText}>{reason}</Text>
              </View>
            ))}
          </View>
        )}
        {visitNote && <Text style={styles.activityDescription}>{visitNote}</Text>}
        <VenueSourceNotice source={activity.source} />
        {activity.rating && (
          <View style={styles.activityRating}>
            <Ionicons name="star" size={14} color="#fbbf24" />
            <Text style={styles.activityRatingText}>{activity.rating}</Text>
            {activity.reviewCount && (
              <Text style={styles.activityReviewCount}>
                ({activity.reviewCount.toLocaleString()} reviews)
              </Text>
            )}
          </View>
        )}
        {activity.bookingUrl && (
          <TouchableOpacity
            style={styles.bookButton}
            onPress={handleBooking}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={
              partnerLabel
                ? `Check options on ${partnerLabel} for ${activity.title}`
                : `Check availability for ${activity.title}`
            }
          >
            <Ionicons
              name={activity.type === 'restaurant' ? 'restaurant-outline' : 'ticket-outline'}
              size={16}
              color={bookingButtons.primaryText}
            />
            <Text style={styles.bookButtonText}>
              {partnerLabel ? `Book on ${partnerLabel}` : 'Check availability'}
            </Text>
            <Ionicons name="open-outline" size={14} color={bookingButtons.primaryText} />
          </TouchableOpacity>
        )}
        {activity.bookingUrl && activity.freeCancellation && (
          <View style={styles.freeCancelRow}>
            <Ionicons name="checkmark-circle" size={12} color="#0F766E" />
            <Text style={styles.freeCancelText}>Free cancellation</Text>
          </View>
        )}
      </View>
    </View>
  );
}

function FeaturedHotelCard({
  hotel,
}: {
  hotel: NonNullable<import('../../stores/tripStore').Trip['hotel']>;
}) {
  const { tripId, startHandoff, fallbackReview } = useBookingHandoff();
  const resolvedPartner = resolveAffiliatePartnerForItem(hotel.bookingUrl, hotel.affiliatePartner);
  const partnerLabel =
    resolvedPartner && resolvedPartner !== 'partner'
      ? formatAffiliatePartnerName(resolvedPartner)
      : undefined;

  const handleBooking = () => {
    if (!hotel.bookingUrl) return;
    if (!isAllowedAffiliateUrl(hotel.bookingUrl)) {
      fallbackReview();
      return;
    }
    const priceLabel =
      Number.isFinite(hotel.pricePerNight) && hotel.currency
        ? `${formatKnownPrice(hotel.pricePerNight, hotel.currency)} / night`
        : undefined;
    startHandoff({
      itemType: 'hotel',
      itemId: hotel.id,
      itemName: hotel.name,
      affiliatePartner: resolvedPartner,
      affiliateUrl: hotel.bookingUrl,
      tripId,
      price: Number.isFinite(hotel.pricePerNight) ? hotel.pricePerNight : undefined,
      currency: hotel.currency,
      priceLabel,
      source: 'itinerary',
    });
  };

  return (
    <View style={styles.hotelCard}>
      {hotel.images && hotel.images.length > 0 && (
        <TravelImage
          source={{ uri: hotel.images[0] }}
          style={styles.hotelCardImage}
          accessible={false}
        />
      )}
      <View style={styles.hotelCardContent}>
        <View style={styles.hotelCardHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.hotelCardName}>{hotel.name}</Text>
            {hotel.rating > 0 && (
              <View style={styles.hotelCardRating}>
                <Ionicons name="star" size={14} color="#fbbf24" />
                <Text style={styles.hotelCardRatingText}>{hotel.rating}</Text>
                {hotel.reviewCount != null && hotel.reviewCount > 0 && (
                  <Text style={styles.hotelCardReviewCount}>
                    ({hotel.reviewCount.toLocaleString()} reviews)
                  </Text>
                )}
              </View>
            )}
          </View>
          <View style={styles.hotelCardPriceContainer}>
            <Text style={styles.hotelCardPrice}>
              {formatKnownPrice(hotel.pricePerNight, hotel.currency)}
            </Text>
            {Number.isFinite(hotel.pricePerNight) && !!hotel.currency && (
              <Text style={styles.hotelCardPriceLabel}>per night</Text>
            )}
          </View>
        </View>
        {hotel.amenities && hotel.amenities.length > 0 && (
          <View style={styles.hotelCardAmenities}>
            <Text style={styles.hotelCardAmenityNotice}>Amenities to confirm with the hotel</Text>
            {hotel.amenities.slice(0, 3).map((amenity, index) => (
              <View key={index} style={styles.hotelCardAmenityChip}>
                <Text style={styles.hotelCardAmenityText}>{amenity.replace(/_/g, ' ')}</Text>
              </View>
            ))}
          </View>
        )}
        {Boolean(hotel.bookingUrl) && (
          <TouchableOpacity
            style={styles.hotelCardButton}
            onPress={handleBooking}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={
              partnerLabel
                ? `Check hotel rates on ${partnerLabel} for ${hotel.name}`
                : `Check availability for ${hotel.name}`
            }
          >
            <Ionicons name="bed-outline" size={16} color={bookingButtons.primaryText} />
            <Text style={styles.hotelCardButtonText}>
              {partnerLabel ? `Book on ${partnerLabel}` : 'Check availability'}
            </Text>
            <Ionicons name="open-outline" size={14} color={bookingButtons.primaryText} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

function TransportCard({
  transport,
}: {
  transport: NonNullable<import('../../stores/tripStore').TripDay['transport']>;
}) {
  const { tripId, startHandoff, fallbackReview } = useBookingHandoff();
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);
  const formatDuration = (minutes: number | undefined) => {
    if (minutes === undefined || !Number.isFinite(minutes) || minutes < 0)
      return 'Duration unavailable';
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  };

  const formatTime = formatTripTime;

  const stopsLabel =
    transport.stops === undefined
      ? 'Stops unavailable'
      : transport.stops === 0
        ? 'Direct'
        : `${transport.stops} stop${transport.stops > 1 ? 's' : ''}`;

  const resolvedPartner = resolveAffiliatePartnerForItem(
    transport.bookingUrl,
    transport.affiliatePartner || transport.provider
  );
  const partnerLabel =
    resolvedPartner && resolvedPartner !== 'partner'
      ? formatAffiliatePartnerName(resolvedPartner)
      : undefined;

  const handleBooking = () => {
    if (!transport.bookingUrl) return;
    if (!isAllowedAffiliateUrl(transport.bookingUrl)) {
      fallbackReview();
      return;
    }
    const priceLabel = flightQuoteIsCurrent(transport, now)
      ? formatKnownPrice(transport.price, transport.currency)
      : undefined;
    startHandoff({
      itemType: transport.type === 'flight' ? 'flight' : 'transport',
      itemId: `transport-${transport.departure.airport}-${transport.arrival.airport}`,
      itemName: `${transport.provider} (${transport.departure.airport} → ${transport.arrival.airport})`,
      affiliatePartner: resolvedPartner,
      affiliateUrl: transport.bookingUrl,
      tripId,
      price: flightQuoteIsCurrent(transport, now) ? transport.price : undefined,
      currency: transport.currency,
      priceLabel,
      source: 'itinerary',
    });
  };

  return (
    <View style={styles.transportCard}>
      <LinearGradient
        colors={bookingButtons.oceanGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.transportCardGradient}
      >
        <View style={styles.transportCardHeader}>
          <View style={styles.transportCardProviderRow}>
            <Ionicons name="airplane" size={18} color="#fff" />
            <Text style={styles.transportCardProvider}>{transport.provider}</Text>
          </View>
          <Text style={styles.transportCardPrice}>
            {flightQuoteIsCurrent(transport, now)
              ? formatKnownPrice(transport.price, transport.currency)
              : 'Price expired or unavailable'}
          </Text>
        </View>
        <View style={styles.transportCardRoute}>
          <View style={styles.transportCardEndpoint}>
            <Text style={styles.transportCardAirport}>{transport.departure.airport}</Text>
            <Text style={styles.transportCardTime}>{formatTime(transport.departure.dateTime)}</Text>
            <Text style={styles.transportCardCity}>{transport.departure.city}</Text>
          </View>
          <View style={styles.transportCardMiddle}>
            <Text style={styles.transportCardDuration}>{formatDuration(transport.duration)}</Text>
            <View style={styles.transportCardLine}>
              <View style={styles.transportCardLineDot} />
              <View style={styles.transportCardLinePath} />
              <Ionicons name="airplane" size={12} color="rgba(255,255,255,0.8)" />
              <View style={styles.transportCardLinePath} />
              <View style={styles.transportCardLineDot} />
            </View>
            <Text style={styles.transportCardStops}>{stopsLabel}</Text>
          </View>
          <View style={styles.transportCardEndpoint}>
            <Text style={styles.transportCardAirport}>{transport.arrival.airport}</Text>
            <Text style={styles.transportCardTime}>{formatTime(transport.arrival.dateTime)}</Text>
            <Text style={styles.transportCardCity}>{transport.arrival.city}</Text>
          </View>
        </View>
        {transport.bookingUrl && (
          <TouchableOpacity
            style={styles.transportCardButton}
            onPress={handleBooking}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={`Check flight options from ${transport.departure.airport} to ${transport.arrival.airport}`}
          >
            <Text style={styles.transportCardButtonText}>
              {partnerLabel ? `Check on ${partnerLabel}` : 'Check flight options'}
            </Text>
            <Ionicons name="open-outline" size={16} color={bookingButtons.inverseText} />
          </TouchableOpacity>
        )}
      </LinearGradient>
    </View>
  );
}

/**
 * Bottom sheet modal showing all bookable items across the trip plus Trip Essentials.
 */
function BookingsSheet({
  visible,
  onClose,
  bookableItems,
  essentials,
  costReferences,
}: {
  visible: boolean;
  onClose: () => void;
  bookableItems: { activity: Activity; dayNumber: number }[];
  essentials: TripEssentialOption[];
  costReferences: string[];
}) {
  const { tripId, openingHandoff, confirmHandoff, fallbackReview } = useBookingHandoff();
  const reduceMotion = useReduceMotion();
  const [pendingSheetHandoff, setPendingSheetHandoff] = useState<ConfirmAffiliateOpenParams | null>(
    null
  );
  const pendingFallbackReviewRef = useRef(false);

  const flushPendingFallbackReview = useCallback(() => {
    if (!pendingFallbackReviewRef.current) return;
    pendingFallbackReviewRef.current = false;
    fallbackReview();
  }, [fallbackReview]);

  useEffect(() => {
    if (!visible) {
      setPendingSheetHandoff(null);
      if (Platform.OS !== 'ios' && pendingFallbackReviewRef.current) {
        flushPendingFallbackReview();
      }
    }
  }, [visible, flushPendingFallbackReview]);

  const startInlineHandoff = useCallback((params: ConfirmAffiliateOpenParams) => {
    if (!isAllowedAffiliateUrl(params.affiliateUrl)) {
      hapticFeedback.warning();
      Alert.alert(
        'Partner Link Unavailable',
        'This partner link could not be verified. Try another booking option from the itinerary.'
      );
      return;
    }
    hapticFeedback.light();
    setPendingSheetHandoff(params);
  }, []);

  const handleRequestClose = () => {
    if (openingHandoff) return;
    if (pendingSheetHandoff) {
      setPendingSheetHandoff(null);
      return;
    }
    onClose();
  };

  const renderBookableItem = ({ item }: { item: { activity: Activity; dayNumber: number } }) => {
    const { activity, dayNumber } = item;
    const contextLabel = getBookableItemContextLabel(dayNumber, activity.type);
    const resolvedPartner = resolveAffiliatePartnerForItem(
      activity.bookingUrl,
      activity.affiliatePartner
    );
    const partnerLabel =
      resolvedPartner && resolvedPartner !== 'partner'
        ? formatAffiliatePartnerName(resolvedPartner)
        : undefined;

    const handleBook = () => {
      if (!activity.bookingUrl || !isAllowedAffiliateUrl(activity.bookingUrl)) {
        // Defer fallback Alert until after Modal dismissal completes to avoid iOS UIKit modal/alert race.
        pendingFallbackReviewRef.current = true;
        onClose();
        return;
      }
      startInlineHandoff({
        itemType: itemTypeForAffiliateActivityType(activity.type),
        itemId: activity.id,
        itemName: activity.title,
        affiliatePartner: resolvedPartner,
        affiliateUrl: activity.bookingUrl,
        tripId,
        price: activity.estimatedCost?.amount,
        currency: activity.estimatedCost?.currency,
        priceLabel: activity.price,
        source: 'booking_checklist',
      });
    };

    return (
      <View style={styles.sheetItem}>
        <View style={styles.sheetItemInfo}>
          <Text style={styles.sheetItemDay}>{contextLabel}</Text>
          <Text style={styles.sheetItemTitle} numberOfLines={1}>
            {activity.title}
          </Text>
          {activity.price && <Text style={styles.sheetItemPrice}>{activity.price}</Text>}
        </View>
        <TouchableOpacity
          style={styles.sheetItemButton}
          onPress={handleBook}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel={
            partnerLabel
              ? `Open ${partnerLabel} for ${activity.title}`
              : `Check options for ${activity.title}`
          }
        >
          <Text style={styles.sheetItemButtonText}>{partnerLabel ? partnerLabel : 'Check'}</Text>
          <Ionicons name="open-outline" size={14} color="#fff" />
        </TouchableOpacity>
      </View>
    );
  };

  const listHeader = useMemo(
    () =>
      costReferences.length ? (
        <View style={{ marginBottom: 20 }}>
          <Text style={styles.sheetItemTitle}>Known price references</Text>
          {costReferences.map((reference) => (
            <Text key={reference} style={styles.sheetItemPrice}>
              {reference}
            </Text>
          ))}
          <Text style={styles.sheetReferenceNote}>
            Partial estimates, kept in their original currencies. These aren’t a total for your
            travel party. Check final prices, taxes, and availability with each partner.
          </Text>
        </View>
      ) : null,
    [costReferences]
  );

  const listFooter = useMemo(
    () =>
      essentials.length > 0 ? (
        <View style={styles.sheetEssentialsSection}>
          <Text style={styles.sheetEssentialsTitle}>Trip essentials</Text>
          {essentials.map((essential) => (
            <View key={essential.id} style={styles.sheetEssentialRow}>
              <View style={styles.sheetEssentialInfo}>
                <Text style={styles.sheetItemTitle}>{essential.title}</Text>
                <Text style={styles.sheetItemPrice}>
                  {essential.subtitle} · {essential.partnerLabel}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.sheetItemButton}
                onPress={() => {
                  startInlineHandoff({
                    itemType: itemTypeForAffiliatePartner(essential.partner),
                    itemId: essential.id,
                    itemName: essential.title,
                    affiliatePartner: essential.partner,
                    affiliateUrl: essential.url,
                    tripId,
                    source: 'booking_checklist',
                  });
                }}
                accessibilityRole="button"
                accessibilityLabel={`${essential.title} via ${essential.partnerLabel}`}
              >
                <Text style={styles.sheetItemButtonText}>{essential.partnerLabel}</Text>
                <Ionicons name="open-outline" size={14} color="#fff" />
              </TouchableOpacity>
            </View>
          ))}
          <Text style={styles.sheetEssentialsDisclosure}>{AFFILIATE_DISCLOSURE_SHORT}</Text>
        </View>
      ) : null,
    [essentials, startInlineHandoff, tripId]
  );

  return (
    <Modal
      visible={visible}
      animationType={reduceMotion ? 'none' : 'slide'}
      presentationStyle="pageSheet"
      onRequestClose={handleRequestClose}
      onDismiss={flushPendingFallbackReview}
    >
      <SafeAreaView
        edges={['top', 'bottom']}
        style={styles.sheetContainer}
        accessibilityViewIsModal
      >
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle} accessibilityRole="header">
            {bookableItems.length} Booking {bookableItems.length === 1 ? 'Option' : 'Options'}
          </Text>
          <TouchableOpacity
            onPress={handleRequestClose}
            style={styles.sheetClose}
            accessibilityRole="button"
            accessibilityLabel="Close bookings"
          >
            <Ionicons name="close" size={24} color="#0f172a" />
          </TouchableOpacity>
        </View>
        <Text style={styles.sheetSubtitle}>
          Continue directly to trusted partners to confirm live prices and availability. Your
          itinerary stays saved in Faroway.
        </Text>
        <Text style={styles.sheetDisclosure}>{AFFILIATE_DISCLOSURE_SHORT}</Text>
        <FlatList
          data={bookableItems}
          ListHeaderComponent={listHeader}
          ListFooterComponent={listFooter}
          renderItem={renderBookableItem}
          keyExtractor={(item) => item.activity.id}
          contentContainerStyle={styles.sheetList}
          ItemSeparatorComponent={() => <View style={styles.sheetSeparator} />}
        />
        <AffiliateHandoffSheet
          inline
          visible={visible && pendingSheetHandoff !== null}
          params={pendingSheetHandoff}
          opening={openingHandoff}
          onClose={() => {
            if (!openingHandoff) setPendingSheetHandoff(null);
          }}
          onConfirm={(params) => {
            void confirmHandoff(params).then((opened) => {
              if (opened) {
                setPendingSheetHandoff(null);
                onClose();
              }
            });
          }}
        />
      </SafeAreaView>
    </Modal>
  );
}

export default function TripDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const owner = useUserStore((state) => state.user?.id);
  const revision = useUserStore((state) => state.accountRevision);
  return <TripDetailSession key={`${owner ?? 'guest'}:${revision}:${id}`} id={id} />;
}

function TripDetailSession({ id }: { id: string | undefined }) {
  const router = useRouter();
  const mounted = useRef(false);
  const shareLock = useRef(false);
  const refreshLock = useRef(false);
  const deleteLock = useRef(false);
  const detailController = useRef<AbortController | null>(null);
  const [account] = useState(() => {
    const state = useUserStore.getState();
    return { owner: state.user?.id, revision: state.accountRevision };
  });
  const isActive = useCallback(() => {
    const current = useUserStore.getState();
    return (
      mounted.current &&
      current.user?.id === account.owner &&
      current.accountRevision === account.revision
    );
  }, [account]);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const { trips, currentTrip, isHydrated, saveTrip, setCurrentTrip } = useTripStore();
  const { getTripById, deleteTrip } = useTrips();
  const { isAuthenticated } = useAuthContext();
  const { tripGenerationCount, shouldShowRatingPrompt } = usePromptStore();
  const reduceMotion = useReduceMotion();
  const insets = useOptionalSafeAreaInsets();
  const [selectedDay, setSelectedDay] = useState(0);
  const [showDiningRequirements, setShowDiningRequirements] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [showAuthGate, setShowAuthGate] = useState(false);
  const [showRatingPrompt, setShowRatingPrompt] = useState(false);
  const [showBookingsSheet, setShowBookingsSheet] = useState(false);
  const [handoffParams, setHandoffParams] = useState<ConfirmAffiliateOpenParams | null>(null);
  const [openingHandoff, setOpeningHandoff] = useState(false);
  const openingHandoffRef = useRef(false);
  const [showRemixSheet, setShowRemixSheet] = useState(false);
  const [remixInitialAction, setRemixInitialAction] = useState<CopilotActionType | null>(null);
  const [scheduleShiftMinutes, setScheduleShiftMinutes] = useState(0);
  const [isLoadingTrip, setIsLoadingTrip] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);

  const scrollY = useRef(new Animated.Value(0)).current;
  const trip = selectTripDetail(id, trips, currentTrip);

  const [quoteClock, setQuoteClock] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setQuoteClock(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);
  const costReferences = useMemo(
    () => (trip ? summarizeTripCosts(trip, quoteClock || Date.now()) : []),
    [trip, quoteClock]
  );

  const bookableItems = useMemo(() => (trip ? collectBookingOptions(trip) : []), [trip]);
  const tripEssentials = useMemo(() => resolveTripEssentials(trip?.essentials), [trip?.essentials]);

  const bookableCount = bookableItems.length;

  const handleStartHandoff = useCallback((params: ConfirmAffiliateOpenParams) => {
    if (!isAllowedAffiliateUrl(params.affiliateUrl)) {
      hapticFeedback.warning();
      Alert.alert(
        'Partner Link Unavailable',
        'This partner link could not be verified. Try another booking option from the itinerary.'
      );
      return;
    }
    hapticFeedback.light();
    setHandoffParams(params);
  }, []);

  const handleConfirmHandoff = useCallback(
    async (params: ConfirmAffiliateOpenParams): Promise<boolean> => {
      if (openingHandoffRef.current || openingHandoff) return false;
      openingHandoffRef.current = true;
      setOpeningHandoff(true);
      const {
        priceLabel: _priceLabel,
        cancellationLabel: _cancellationLabel,
        ...trackingParams
      } = params;
      try {
        await openAffiliateLink(trackingParams, openURL);
        if (isActive()) setHandoffParams(null);
        return true;
      } catch {
        if (isActive()) {
          Alert.alert(
            'Couldn’t open partner site',
            'Please try again or check your connection. Your trip stays saved in Faroway.'
          );
        }
        return false;
      } finally {
        openingHandoffRef.current = false;
        if (isActive()) setOpeningHandoff(false);
      }
    },
    [isActive, openingHandoff]
  );

  const resolvedTripId = trip?.id;
  const handoffContextValue = useMemo<BookingHandoffContextValue>(
    () => ({
      tripId: resolvedTripId,
      openingHandoff,
      startHandoff: handleStartHandoff,
      confirmHandoff: handleConfirmHandoff,
      fallbackReview: () => reviewSavedTripBooking(resolvedTripId, openURL),
    }),
    [resolvedTripId, openingHandoff, handleStartHandoff, handleConfirmHandoff]
  );

  useFocusEffect(
    useCallback(() => {
      if (!id) {
        setIsLoadingTrip(false);
        setLoadError('This trip link is incomplete.');
        return;
      }

      // Read the cache at focus time so publishing fetched detail does not
      // restart this request. Cached remote trips still need revalidation.
      const saved = useTripStore.getState();
      const cachedTrip = selectTripDetail(id, saved.trips, saved.currentTrip);
      if (!isHydrated) return;

      if (id.startsWith('local_')) {
        setIsLoadingTrip(false);
        setLoadError(cachedTrip ? null : 'This offline trip is not available on this device.');
        return;
      }

      const controller = new AbortController();
      detailController.current = controller;
      refreshLock.current = false;
      setRefreshing(false);
      setIsLoadingTrip(!cachedTrip || cachedTrip.days.length === 0);
      setLoadError(null);

      getTripById(id, controller.signal)
        .catch((error: unknown) => {
          if (!controller.signal.aborted) {
            const message = error instanceof Error ? error.message : 'Unable to load this trip.';
            setLoadError(
              message === 'Failed to fetch' || message === 'Network request failed'
                ? 'We couldn’t reach Faroway. Check your connection and try again.'
                : message
            );
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setIsLoadingTrip(false);
        });

      return () => {
        controller.abort();
        if (detailController.current === controller) detailController.current = null;
      };
      // A retry intentionally replaces the focus callback without changing its inputs.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [getTripById, id, isHydrated, loadAttempt])
  );

  // Clamp selectedDay when trip days change (e.g. after refresh with fewer days)
  useEffect(() => {
    if (trip?.days && selectedDay >= trip.days.length) {
      setSelectedDay(Math.max(0, trip.days.length - 1));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trip?.days?.length, selectedDay]);

  // Show rating prompt after 10s on completed trips for authenticated users
  useEffect(() => {
    if (!isAuthenticated || trip?.status !== 'completed' || !shouldShowRatingPrompt()) return;
    const timer = setTimeout(() => {
      setShowRatingPrompt(true);
    }, 10000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, trip?.status]);

  const onRefresh = async () => {
    const controller = detailController.current;
    if (!id || !isActive() || refreshLock.current || !controller || controller.signal.aborted)
      return;
    refreshLock.current = true;
    setRefreshing(true);
    setLoadError(null);
    hapticFeedback.light();
    try {
      // Use getTripById which properly transforms itinerary data with booking URLs
      const latest = await getTripById(id, controller.signal);
      if (!isActive() || controller.signal.aborted) return;
      if (!latest) throw new Error('The latest saved trip could not be loaded.');
      hapticFeedback.success();
    } catch (error) {
      if (!isActive() || controller.signal.aborted) return;
      logger.error('Failed to refresh trip:', error);
      hapticFeedback.error();
      Alert.alert(
        'Couldn’t refresh trip',
        'Your last loaded trip is kept. Check your connection and available device storage, then try again.'
      );
    } finally {
      if (detailController.current === controller) {
        refreshLock.current = false;
        if (isActive()) setRefreshing(false);
      }
    }
  };

  const handleShare = async () => {
    if (!id || !isActive() || shareLock.current) return;
    hapticFeedback.light();
    if (!isAuthenticated) {
      setShowAuthGate(true);
      return;
    }
    shareLock.current = true;
    setIsSharing(true);
    try {
      const action = await new Promise<'cancel' | 'share' | 'revoke'>((resolve) =>
        Alert.alert(
          'Make this trip public?',
          'Anyone with the link can see your dates and itinerary. The link remains active if you cancel the share sheet. You can turn off public access from this sharing menu.',
          [
            { text: 'Cancel', style: 'cancel', onPress: () => resolve('cancel') },
            {
              text: 'Turn off public access',
              style: 'destructive',
              onPress: () => resolve('revoke'),
            },
            { text: 'Create public link', onPress: () => resolve('share') },
          ],
          { cancelable: true, onDismiss: () => resolve('cancel') }
        )
      );
      if (!isActive() || action === 'cancel') return;
      if (action === 'revoke') {
        await revokeOwnedTripShare(id);
        if (isActive())
          Alert.alert('Public access turned off', 'The old public link no longer works.');
        return;
      }
      const url = await shareOwnedTrip(id);
      if (!isActive()) return;
      await Share.share({
        message: `Check out my trip to ${trip?.destination}! ${url}`,
        url,
        title: `${trip?.destination} Trip Itinerary`,
      });
    } catch (error) {
      if (!isActive()) return;
      Alert.alert(
        'Sharing did not finish',
        `${error instanceof Error ? error.message : 'Please try again.'} If a public link was created, it stays active until you turn off public access.`
      );
    } finally {
      shareLock.current = false;
      if (isActive()) setIsSharing(false);
    }
  };

  if (!trip && isLoadingTrip) {
    return (
      <SafeAreaView
        edges={['top', 'bottom']}
        style={styles.skeletonLoadingContainer}
        accessibilityRole="progressbar"
        accessibilityLabel="Loading trip"
      >
        <Skeleton width="100%" height={220} borderRadius={16} />
        <View style={{ marginTop: 20, gap: 12 }}>
          <Skeleton width="65%" height={26} borderRadius={8} />
          <Skeleton width="45%" height={16} borderRadius={6} />
        </View>
        <View style={{ marginTop: 28 }}>
          <ActivityCardSkeleton />
          <ActivityCardSkeleton />
          <ActivityCardSkeleton />
        </View>
      </SafeAreaView>
    );
  }

  if (!trip) {
    const needsSignIn = loadError?.toLowerCase().includes('sign in') ?? false;
    const canRetry = Boolean(
      id &&
      !id.startsWith('local_') &&
      loadError &&
      !needsSignIn &&
      loadError !== 'Trip not found' &&
      loadError !== 'This trip link is incomplete.' &&
      !loadError.includes('could not be verified') &&
      !loadError.toLowerCase().includes('account changed')
    );

    return (
      <SafeAreaView style={styles.errorState} edges={['top', 'bottom']}>
        <View style={styles.errorStateIcon} accessible={false}>
          <Ionicons name="map-outline" size={40} color={colors.primary[500]} />
        </View>
        <Text style={styles.errorStateTitle} accessibilityRole="header">
          Couldn’t open this trip
        </Text>
        <Text style={styles.errorStateMessage} accessibilityLiveRegion="polite">
          {loadError || 'The trip may have been removed or the link may be invalid.'}
        </Text>
        <Button
          title={needsSignIn ? 'Sign in to view trips' : canRetry ? 'Try again' : 'Go to My Trips'}
          onPress={() => {
            if (needsSignIn) {
              setShowAuthGate(true);
            } else if (canRetry) {
              setLoadAttempt((attempt) => attempt + 1);
            } else {
              router.replace('/(tabs)/trips');
            }
          }}
          size="lg"
          fullWidth
          style={styles.errorStatePrimary}
        />
        <TouchableOpacity
          style={styles.errorStateBack}
          onPress={() => router.dismissTo('/(tabs)/trips')}
          accessibilityRole="button"
        >
          <Text style={styles.errorStateBackText}>Go back</Text>
        </TouchableOpacity>
        <AuthGate
          visible={showAuthGate}
          trigger="general"
          onClose={() => setShowAuthGate(false)}
          onAuthenticated={() => {
            if (!isActive()) return;
            setShowAuthGate(false);
            setLoadAttempt((attempt) => attempt + 1);
          }}
        />
      </SafeAreaView>
    );
  }

  const requirementLines = travelerRequirementLines(trip.requirements);
  const hasPlanningIdeas = trip.days.some((day) =>
    day.activities.some((activity) => activity.planningIdea === true)
  );
  const isLocalTrip = trip.id.startsWith('local_');
  const timingDay = trip.days[selectedDay]
    ? transformItineraryDays([trip.days[selectedDay]])[0]
    : undefined;
  const todayLocalDate = (() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  })();
  const isViewingToday = timingDay?.date?.slice(0, 10) === todayLocalDate;
  const shiftedSchedule = shiftDaySchedule(timingDay, isViewingToday ? scheduleShiftMinutes : 0);
  const dayRouteSummary = summarizeDayRoute(timingDay);
  const dayMapsUrl =
    Platform.OS === 'ios'
      ? (buildAppleMapsDayRouteUrl(timingDay, trip.destination, trip.country) ??
        buildGoogleMapsDayRouteUrl(timingDay, trip.destination, trip.country))
      : (buildGoogleMapsDayRouteUrl(timingDay, trip.destination, trip.country) ??
        buildAppleMapsDayRouteUrl(timingDay, trip.destination, trip.country));

  const handleOpenDayInMaps = () => {
    if (!dayMapsUrl) return;
    hapticFeedback.light();
    const openFallback = () =>
      openURL(dayMapsUrl).catch(() => {
        Alert.alert('Could not open Maps', 'Please open your Maps app to view this day route.');
      });
    if (Linking && typeof Linking.openURL === 'function') {
      void Linking.openURL(dayMapsUrl).catch(() => {
        void openFallback();
      });
      return;
    }
    void openFallback();
  };

  const handleApplyUpdatedDays = (updatedDays: TripDay[], updatedAt?: string) => {
    if (!isActive() || !trip) return;
    const updatedTrip = {
      ...trip,
      days: updatedDays,
      ...(updatedAt ? { updatedAt } : {}),
    };
    if (typeof saveTrip === 'function') saveTrip(updatedTrip);
    if (typeof setCurrentTrip === 'function') setCurrentTrip(updatedTrip);
  };

  const handleSyncAfterRemix = () => {
    const controller = detailController.current;
    if (!id || !isActive() || id.startsWith('local_') || !controller || controller.signal.aborted) {
      return;
    }
    void getTripById(id, controller.signal).catch(() => undefined);
  };
  const visibleTips = (timingDay?.tips ?? []).filter(
    (tip) => !timingDay?.timingProposal || !isTimingNote(tip)
  );
  const diningCautions = visibleTips.filter((tip) => /allerg|cross[- ]contact/i.test(tip));
  const otherTips = visibleTips.filter((tip) => !diningCautions.includes(tip));
  const timingNames: Record<string, string> = {};
  for (const activity of timingDay?.activities ?? []) {
    const eventId =
      activity.type === 'restaurant'
        ? `meal:${activity.scheduleSlot}:${activity.id}`
        : `activity:${activity.id}`;
    timingNames[eventId] = activity.title;
  }

  const formatDateRange = () => {
    const start = formatTripDate(trip.startDate, { month: 'short', day: 'numeric' });
    const end = formatTripDate(trip.endDate, { month: 'short', day: 'numeric', year: 'numeric' });
    return start === 'Date unavailable' || end === 'Date unavailable'
      ? 'Travel dates unavailable'
      : `${start} - ${end}`;
  };

  const headerTranslate = scrollY.interpolate({
    inputRange: [0, HEADER_HEIGHT],
    outputRange: [0, -HEADER_HEIGHT / 2],
    extrapolate: 'clamp',
  });

  const imageScale = scrollY.interpolate({
    inputRange: [-100, 0],
    outputRange: [1.5, 1],
    extrapolate: 'clamp',
  });

  return (
    <BookingHandoffContext.Provider value={handoffContextValue}>
      <View style={styles.container}>
        <StatusBar style="dark" />
        <SafeAreaView edges={['top', 'left', 'right']} style={styles.navigationBar}>
          <View style={styles.heroHeader}>
            <TouchableOpacity
              style={styles.navigationButton}
              onPress={() => router.dismissTo('/(tabs)/trips')}
              accessibilityRole="button"
              accessibilityLabel="Back to trips"
            >
              <Ionicons name="arrow-back" size={24} color={colors.neutral[800]} />
              <Text style={styles.navigationLabel}>Trips</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.navigationButton, isSharing && styles.navigationButtonBusy]}
              onPress={handleShare}
              disabled={isSharing}
              accessibilityRole="button"
              accessibilityState={{ disabled: isSharing, busy: isSharing }}
              accessibilityLabel={isSharing ? 'Sharing trip' : 'Share trip'}
            >
              {isSharing ? (
                <ActivityIndicator size="small" color={colors.neutral[800]} />
              ) : (
                <Ionicons name="share-outline" size={22} color={colors.neutral[800]} />
              )}
              <Text style={styles.navigationLabel}>{isSharing ? 'Sharing…' : 'Share'}</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
        <Animated.ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: (bookableCount > 0 ? 168 : 40) + insets.bottom },
          ]}
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
            useNativeDriver: USE_NATIVE_DRIVER,
          })}
          scrollEventThrottle={16}
          refreshControl={
            isLocalTrip ? undefined : (
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            )
          }
        >
          {/* Hero Image */}
          <Animated.View
            style={[
              styles.heroContainer,
              reduceMotion ? undefined : { transform: [{ translateY: headerTranslate }] },
            ]}
          >
            <Animated.View
              style={[
                styles.heroImage,
                reduceMotion ? undefined : { transform: [{ scale: imageScale }] },
              ]}
            >
              <TravelImage source={{ uri: trip.coverImage }} style={StyleSheet.absoluteFill} />
            </Animated.View>
            <LinearGradient
              colors={['rgba(0,0,0,0.3)', 'transparent', 'rgba(0,0,0,0.8)']}
              style={styles.heroGradient}
            />
            <View style={styles.heroContent}>
              <View style={styles.heroInfo}>
                <Text style={styles.heroCountry}>{trip.country}</Text>
                <Text style={styles.heroTitle} accessibilityRole="header">
                  {trip.destination}
                </Text>
                <View style={styles.heroMeta}>
                  <View style={styles.heroMetaItem}>
                    <Ionicons name="calendar-outline" size={16} color="rgba(255,255,255,0.8)" />
                    <Text style={styles.heroMetaText}>{formatDateRange()}</Text>
                  </View>
                  <View style={styles.heroMetaItem}>
                    <Ionicons name="people-outline" size={16} color="rgba(255,255,255,0.8)" />
                    <Text style={styles.heroMetaText}>
                      {trip.travelers} traveler{trip.travelers > 1 ? 's' : ''}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </Animated.View>

          {/* Content */}
          <View style={styles.content}>
            {trip.planNeedsRefresh && (
              <View style={styles.planRefreshNotice}>
                <Text style={{ color: '#65251e' }}>
                  Your brief changed. The previous plan is kept on the website; update it before
                  booking or sharing.
                </Text>
                <TouchableOpacity
                  accessibilityRole="link"
                  onPress={() => {
                    reviewSavedTripBooking(trip.id, openURL);
                  }}
                  style={{ minHeight: 44, justifyContent: 'center' }}
                >
                  <Text style={{ color: '#9f342e', fontWeight: '700' }}>
                    Review trip on Faroway website
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {hasPlanningIdeas && (
              <View style={styles.planRefreshNotice}>
                <Text accessibilityRole="header" style={styles.incompletePlanTitle}>
                  This plan needs more research
                </Text>
                <Text style={styles.incompletePlanText}>
                  Some stops are planning ideas, not researched venues. Choose specific places and
                  confirm their details before booking or relying on this itinerary.
                </Text>
              </View>
            )}

            {/* Vibes */}
            {trip.vibes && trip.vibes.length > 0 && (
              <View style={styles.vibesSection}>
                <VibeChips vibes={trip.vibes} />
              </View>
            )}

            {/* Featured Hotel */}
            {trip.hotel && <FeaturedHotelCard hotel={trip.hotel} />}

            {requirementLines.length > 0 && (
              <View style={{ paddingHorizontal: 24, paddingVertical: 16 }}>
                <Text
                  accessibilityRole="header"
                  style={{ fontSize: 18, fontWeight: '700', color: '#182B31', marginBottom: 8 }}
                >
                  Your dietary and access needs
                </Text>
                {requirementLines.map((line) => (
                  <Text
                    key={line}
                    style={{ fontSize: 15, lineHeight: 22, color: '#475569', marginBottom: 4 }}
                  >
                    {line}
                  </Text>
                ))}
                <Text style={{ fontSize: 14, lineHeight: 21, color: '#475569' }}>
                  Saved with your trip. Venue suitability is unverified; confirm directly before
                  booking or dining.
                </Text>
              </View>
            )}

            {trip.days.length === 0 && (isLoadingTrip || refreshing) ? (
              <View style={styles.emptyItinerary} accessibilityLiveRegion="polite">
                <ActivityIndicator size="large" color={colors.primary[500]} />
                <Text style={styles.emptyItineraryTitle}>Loading your itinerary…</Text>
              </View>
            ) : trip.days.length === 0 ? (
              <View style={styles.emptyItinerary}>
                <View style={styles.emptyItineraryIcon} accessible={false}>
                  <Ionicons name="time-outline" size={32} color={colors.primary[500]} />
                </View>
                <Text style={styles.emptyItineraryTitle}>
                  {isLocalTrip ? 'Your trip is saved offline' : 'Your itinerary isn’t loaded'}
                </Text>
                <Text style={styles.emptyItineraryText}>
                  {isLocalTrip
                    ? 'This trip is saved on this device, but no itinerary is available yet. Reconnect, then check My Trips for the latest saved version.'
                    : loadError ||
                      'Your trip is saved. Refresh to load its latest day-by-day plan.'}
                </Text>
                <Button
                  title={isLocalTrip ? 'Go to My Trips' : 'Refresh itinerary'}
                  onPress={isLocalTrip ? () => router.replace('/(tabs)/trips') : onRefresh}
                  loading={refreshing}
                  disabled={refreshing}
                  size="md"
                />
              </View>
            ) : (
              <>
                {/* On-Trip Companion, Booking Readiness & Rain-Swap Banner */}
                <OnTripCompanionCard
                  trip={trip}
                  selectedDayIndex={selectedDay}
                  scheduleShiftMinutes={scheduleShiftMinutes}
                  onShiftSchedule={setScheduleShiftMinutes}
                  onSelectActiveDay={setSelectedDay}
                  onStartHandoff={handleStartHandoff}
                  onTriggerRainSwap={(targetDayNum) => {
                    const idx = trip.days.findIndex((d) => d.dayNumber === targetDayNum);
                    if (idx >= 0) setSelectedDay(idx);
                    setRemixInitialAction('rain_backup');
                    setShowRemixSheet(true);
                  }}
                />

                {/* Day Selector */}
                <View style={styles.daySelector}>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.daySelectorContent}
                  >
                    {trip.days.map((day, index) => (
                      <TouchableOpacity
                        key={`${index}:${day.date}`}
                        style={[styles.dayTab, selectedDay === index && styles.dayTabSelected]}
                        onPress={() => {
                          hapticFeedback.selection();
                          setSelectedDay(index);
                        }}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: selectedDay === index }}
                        accessibilityLabel={`Day ${day.dayNumber}, ${formatTripDate(day.date)}`}
                      >
                        <Text
                          style={[
                            styles.dayTabNumber,
                            selectedDay === index && styles.dayTabNumberSelected,
                          ]}
                        >
                          Day {day.dayNumber}
                        </Text>
                        <Text
                          style={[
                            styles.dayTabDate,
                            selectedDay === index && styles.dayTabDateSelected,
                          ]}
                        >
                          {formatTripDate(day.date, {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                {/* Day Theme + 1-Tap Maps & Remix Controls */}
                <View style={styles.dayThemeContainer}>
                  <Text style={styles.dayTheme}>{trip.days[selectedDay]?.theme}</Text>
                  {dayRouteSummary.label ? (
                    <Text style={styles.dayRouteMeta}>{dayRouteSummary.label}</Text>
                  ) : null}
                  {shiftedSchedule.bannerText ? (
                    <View style={styles.shiftBanner}>
                      <Ionicons name="time-outline" size={14} color="#0F766E" />
                      <Text style={styles.shiftBannerText}>{shiftedSchedule.bannerText}</Text>
                    </View>
                  ) : null}
                  <View style={styles.dayActionRow}>
                    {dayMapsUrl ? (
                      <TouchableOpacity
                        style={styles.dayActionButton}
                        onPress={handleOpenDayInMaps}
                        accessibilityRole="button"
                        accessibilityLabel={`Open Day ${trip.days[selectedDay]?.dayNumber ?? selectedDay + 1} route in Maps`}
                      >
                        <Ionicons name="map-outline" size={16} color="#143D46" />
                        <Text style={styles.dayActionButtonText}>Open Day in Maps</Text>
                      </TouchableOpacity>
                    ) : null}
                    {!trip.planNeedsRefresh ? (
                      <TouchableOpacity
                        style={[styles.dayActionButton, styles.dayActionButtonAccent]}
                        onPress={() => {
                          hapticFeedback.light();
                          setRemixInitialAction(null);
                          setShowRemixSheet(true);
                        }}
                        accessibilityRole="button"
                        accessibilityLabel={`Remix or edit Day ${trip.days[selectedDay]?.dayNumber ?? selectedDay + 1}`}
                      >
                        <Ionicons name="sparkles-outline" size={16} color="#9B2D25" />
                        <Text style={styles.dayActionButtonAccentText}>Remix / Edit Day</Text>
                      </TouchableOpacity>
                    ) : null}
                  </View>
                </View>

                {/* Transport */}
                {trip.days[selectedDay]?.transport && (
                  <View style={styles.transportCardWrapper}>
                    <TransportCard transport={trip.days[selectedDay].transport!} />
                  </View>
                )}

                {timingDay?.timingProposal && (
                  <ProposedTiming proposal={timingDay.timingProposal} names={timingNames} />
                )}
                {diningCautions.length > 0 && (
                  <View
                    style={{ paddingVertical: 16, backgroundColor: '#FFF5EB', marginBottom: 16 }}
                  >
                    <Text
                      style={{
                        fontSize: 16,
                        fontWeight: '700',
                        color: '#713F12',
                        marginHorizontal: 24,
                      }}
                    >
                      Confirm allergy requirements before dining
                    </Text>
                    <Text style={styles.dayTip}>
                      Confirm ingredients and cross-contact precautions directly with each
                      restaurant. No venue’s allergy handling has been verified.
                    </Text>
                    <TouchableOpacity
                      accessibilityRole="button"
                      accessibilityState={{ expanded: showDiningRequirements }}
                      onPress={() => setShowDiningRequirements((shown) => !shown)}
                      style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 24 }}
                    >
                      <Text style={{ color: '#713F12', fontWeight: '600' }}>
                        {showDiningRequirements ? 'Hide dining guidance' : 'View dining guidance'}
                      </Text>
                    </TouchableOpacity>
                    {showDiningRequirements &&
                      diningCautions.map((tip) => (
                        <Text key={tip} style={styles.dayTip}>
                          {tip}
                        </Text>
                      ))}
                  </View>
                )}
                {/* Activities */}
                <View style={styles.activitiesContainer}>
                  {timingDay?.activities.map((activity, index) => (
                    <ActivityCard
                      key={activity.id}
                      activity={activity}
                      rationale={explainMobileStop(activity, {
                        vibes: trip.vibes,
                        requirements: trip.requirements,
                        previousActivity: index > 0 ? timingDay.activities[index - 1] : undefined,
                      })}
                      shiftedTime={shiftedSchedule.labelsByActivityId[activity.id]}
                    />
                  ))}
                </View>
                <DiningReviewOptions options={timingDay?.diningOptions} />
                {otherTips.length > 0 && (
                  <View style={{ paddingVertical: 20, backgroundColor: '#EFF5F3', marginTop: 8 }}>
                    <Text
                      style={{
                        fontSize: 18,
                        fontWeight: '700',
                        color: '#182B31',
                        marginHorizontal: 24,
                        marginBottom: 12,
                      }}
                    >
                      Before you go
                    </Text>
                    {otherTips.map((tip, index) => (
                      <Text key={`${index}:${tip}`} style={styles.dayTip}>
                        {tip}
                      </Text>
                    ))}
                  </View>
                )}
              </>
            )}

            {/* AI Disclosure, Issue Reporting & Trip Management */}
            <View
              style={{
                marginHorizontal: 24,
                marginTop: 24,
                marginBottom: 12,
                padding: 16,
                borderRadius: 16,
                backgroundColor: '#F8FAFC',
                borderWidth: 1,
                borderColor: '#E2E8F0',
                gap: 12,
              }}
            >
              <Text style={{ fontSize: 13, lineHeight: 19, color: '#475569' }}>
                AI-generated itinerary — verify opening hours, prices, safety, and booking terms
                directly with venues and providers before traveling.
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel="Report an issue with this itinerary"
                  style={{ minHeight: 44, justifyContent: 'center' }}
                  onPress={() => void openSafeHttpsUrl(`${WEB_BASE_URL}/support`)}
                >
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: '600',
                      color: '#334155',
                      textDecorationLine: 'underline',
                    }}
                  >
                    Report an issue
                  </Text>
                </TouchableOpacity>
                {isAuthenticated &&
                  !trip.id.startsWith('local_') &&
                  typeof deleteTrip === 'function' && (
                    <TouchableOpacity
                      accessibilityRole="button"
                      accessibilityLabel="Delete trip"
                      disabled={isDeleting}
                      style={{
                        minHeight: 44,
                        justifyContent: 'center',
                        opacity: isDeleting ? 0.5 : 1,
                      }}
                      onPress={() => {
                        if (deleteLock.current || !isActive()) return;
                        Alert.alert(
                          'Delete this trip?',
                          'This permanently removes the itinerary from your account.',
                          [
                            { text: 'Cancel', style: 'cancel' },
                            {
                              text: 'Delete trip',
                              style: 'destructive',
                              onPress: () => {
                                if (deleteLock.current || !isActive()) return;
                                deleteLock.current = true;
                                setIsDeleting(true);
                                void deleteTrip(trip.id)
                                  .then(() => {
                                    if (!isActive()) return;
                                    router.replace('/(tabs)/trips');
                                  })
                                  .catch((err: unknown) => {
                                    deleteLock.current = false;
                                    if (!isActive()) return;
                                    setIsDeleting(false);
                                    Alert.alert(
                                      'Could not delete trip',
                                      err instanceof Error
                                        ? err.message
                                        : 'Please check your connection and try again.'
                                    );
                                  });
                              },
                            },
                          ]
                        );
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 14,
                          fontWeight: '600',
                          color: '#B91C1C',
                        }}
                      >
                        {isDeleting ? 'Deleting…' : 'Delete trip'}
                      </Text>
                    </TouchableOpacity>
                  )}
              </View>
            </View>
          </View>
        </Animated.ScrollView>

        {/* Bottom Bar */}
        {bookableCount > 0 && (
          <SafeAreaView edges={['bottom']} style={styles.bottomBar}>
            <Text style={styles.bottomBarLabel}>Check availability and prices with providers</Text>
            <Button
              title="Booking options"
              onPress={() => {
                hapticFeedback.light();
                setShowBookingsSheet(true);
              }}
              size="md"
              fullWidth
            />
            <Text style={styles.bottomBarDisclosure}>{AFFILIATE_DISCLOSURE_SHORT}</Text>
          </SafeAreaView>
        )}

        {/* Bookings Bottom Sheet */}
        <BookingsSheet
          visible={showBookingsSheet}
          onClose={() => setShowBookingsSheet(false)}
          bookableItems={bookableItems}
          essentials={tripEssentials}
          costReferences={costReferences}
        />

        {/* Branded Affiliate Partner Handoff Sheet */}
        <AffiliateHandoffSheet
          visible={handoffParams !== null}
          params={handoffParams}
          opening={openingHandoff}
          onClose={() => {
            if (!openingHandoff) setHandoffParams(null);
          }}
          onConfirm={(params) => {
            void handleConfirmHandoff(params);
          }}
        />

        {/* Day Remix Bottom Sheet */}
        <TripRemixSheet
          visible={showRemixSheet}
          onClose={() => {
            setShowRemixSheet(false);
            setRemixInitialAction(null);
          }}
          tripId={trip.id}
          days={trip.days}
          dayNumber={trip.days[selectedDay]?.dayNumber ?? selectedDay + 1}
          expectedUpdatedAt={trip.updatedAt}
          initialAction={remixInitialAction}
          onApplyUpdatedDays={handleApplyUpdatedDays}
          onSyncComplete={handleSyncAfterRemix}
        />

        {/* Auth gate for guests */}
        <AuthGate
          visible={showAuthGate}
          trigger="share"
          tripPreview={
            trip ? { destination: trip.destination, coverImage: trip.coverImage } : undefined
          }
          onClose={() => setShowAuthGate(false)}
        />

        {/* Rating prompt for authenticated users on completed trips */}
        <RatingPrompt
          visible={showRatingPrompt}
          tripCount={tripGenerationCount}
          onClose={() => setShowRatingPrompt(false)}
        />
      </View>
    </BookingHandoffContext.Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: travel.paperBg,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: travel.paperBg,
  },
  skeletonLoadingContainer: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
    backgroundColor: travel.paperBg,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: colors.neutral[500],
  },
  errorState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    backgroundColor: '#fff',
  },
  errorStateIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary[50],
    marginBottom: 20,
  },
  errorStateTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.neutral[900],
    textAlign: 'center',
  },
  errorStateMessage: {
    marginTop: 10,
    fontSize: 15,
    lineHeight: 22,
    color: colors.neutral[600],
    textAlign: 'center',
  },
  errorStatePrimary: {
    marginTop: 28,
  },
  errorStateBack: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 16,
    marginTop: 8,
  },
  errorStateBackText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.neutral[600],
  },
  scrollContent: {
    paddingBottom: 120,
  },
  heroContainer: {
    height: HEADER_HEIGHT,
    overflow: 'hidden',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  heroContent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
    padding: 16,
    // The paper section overlaps the hero by 24; keep the last metadata line clear.
    paddingBottom: 40,
  },
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  navigationBar: { backgroundColor: travel.paperBg, paddingHorizontal: 16 },
  navigationButton: {
    minHeight: 48,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  navigationButtonBusy: {
    opacity: 0.6,
  },
  navigationLabel: { fontSize: 16, fontWeight: '600', color: colors.neutral[800] },
  heroInfo: {
    marginBottom: 8,
  },
  heroCountry: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
    letterSpacing: 0,
    marginBottom: 4,
  },
  heroTitle: {
    fontFamily: fontFamilies.display,
    fontSize: 32,
    lineHeight: 38,
    fontWeight: fontWeightForPlatform('700'),
    color: '#fff',
    marginBottom: 12,
  },
  heroMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  heroMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroMetaText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  content: {
    backgroundColor: travel.paperBg,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    marginTop: -24,
    paddingTop: 24,
  },
  incompletePlanTitle: { fontSize: 17, fontWeight: '700', color: '#65251e', marginBottom: 8 },
  incompletePlanText: { fontSize: 15, lineHeight: 22, color: '#65251e' },
  planRefreshNotice: {
    marginHorizontal: 16,
    marginBottom: 24,
    padding: 12,
    backgroundColor: '#fff5ee',
    borderRadius: 12,
  },
  vibesSection: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  emptyItinerary: {
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 48,
  },
  emptyItineraryIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary[50],
    marginBottom: 16,
  },
  emptyItineraryTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.neutral[900],
    textAlign: 'center',
  },
  emptyItineraryText: {
    marginTop: 8,
    marginBottom: 20,
    fontSize: 14,
    lineHeight: 21,
    color: colors.neutral[600],
    textAlign: 'center',
  },
  daySelector: {
    marginBottom: 16,
  },
  daySelectorContent: {
    paddingHorizontal: 24,
    gap: 8,
  },
  dayTab: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: borderRadius.lg,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
  },
  dayTabSelected: {
    backgroundColor: colors.action.primary,
  },
  dayTabNumber: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.surface[600],
    marginBottom: 2,
  },
  dayTabNumberSelected: {
    color: '#fff',
  },
  dayTabDate: {
    fontSize: 12,
    color: colors.surface[600],
  },
  dayTabDateSelected: {
    color: 'rgba(255,255,255,0.92)',
  },
  dayTip: {
    color: '#53676C',
    fontSize: 14,
    lineHeight: 21,
    marginHorizontal: 24,
    marginBottom: 12,
  },
  dayThemeContainer: {
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  dayTheme: {
    fontFamily: fontFamilies.display,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: fontWeightForPlatform('700'),
    color: '#0f172a',
  },
  activitiesContainer: {
    paddingHorizontal: 24,
  },
  activityCard: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  activityTime: {
    alignItems: 'center',
    width: 54,
    marginRight: 10,
  },
  activityTimeText: {
    fontSize: 12,
    fontWeight: '600',
    color: travel.muted,
    marginBottom: 8,
  },
  activityDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  activityLine: {
    flex: 1,
    width: 2,
    backgroundColor: '#e2e8f0',
    marginTop: 8,
  },
  activityContent: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  activityImage: {
    width: '100%',
    height: 120,
  },
  activityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  activityTypeIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activityInfo: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
  },
  activityDuration: {
    fontSize: 12,
    color: travel.muted,
    marginTop: 2,
  },
  activityPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary[800],
  },
  activityDescription: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 20,
    marginBottom: 8,
    paddingHorizontal: 16,
  },
  activityRating: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  activityRatingText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0f172a',
    marginLeft: 4,
  },
  activityReviewCount: {
    fontSize: 13,
    color: travel.muted,
    marginLeft: 4,
  },
  bookButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 46,
    backgroundColor: bookingButtons.primaryBg,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: borderRadius.md,
  },
  bookButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: bookingButtons.primaryText,
  },
  freeCancelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingBottom: 12,
  },
  freeCancelText: {
    fontSize: 11,
    color: '#0F766E',
    fontWeight: '600',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    gap: 8,
    backgroundColor: '#ffffff',
    paddingHorizontal: 24,
    paddingVertical: 12,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  bottomBarInfo: { flex: 1, minWidth: 0, paddingRight: 12 },
  bottomBarLabel: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
    color: '#475569',
    marginBottom: 2,
  },
  bottomBarDisclosure: {
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 15,
    color: '#475569',
  },
  bottomBarPrice: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700',
    color: '#0f172a',
  },
  bookAllButton: {
    minWidth: 140,
  },
  // Featured Hotel Card
  hotelCard: {
    marginHorizontal: 24,
    marginBottom: 24,
    borderRadius: borderRadius.lg,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    overflow: 'hidden',
    ...shadows.md,
  },
  hotelCardImage: {
    width: '100%',
    height: 160,
  },
  hotelCardContent: {
    padding: 16,
  },
  hotelCardHeader: {
    gap: 8,
    marginBottom: 12,
  },
  hotelCardName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 4,
  },
  hotelCardRating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  hotelCardRatingText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0f172a',
    marginLeft: 4,
  },
  hotelCardReviewCount: {
    fontSize: 13,
    color: travel.muted,
    marginLeft: 4,
  },
  hotelCardPriceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  hotelCardPrice: {
    fontSize: 14,
    fontWeight: '500',
    color: '#0f172a',
  },
  hotelCardPriceLabel: {
    fontSize: 12,
    color: travel.muted,
  },
  hotelCardAmenities: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  hotelCardAmenityNotice: {
    width: '100%',
    fontSize: 12,
    lineHeight: 18,
    color: '#475569',
  },
  hotelCardAmenityChip: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: borderRadius.sm,
  },
  hotelCardAmenityText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '500',
  },
  hotelCardButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 46,
    backgroundColor: bookingButtons.primaryBg,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: borderRadius.md,
  },
  hotelCardButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: bookingButtons.primaryText,
  },
  // Transport Card
  transportCardWrapper: {
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  transportCard: {
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    ...shadows.md,
  },
  transportCardGradient: {
    padding: 16,
  },
  transportCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  transportCardProviderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  transportCardProvider: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  transportCardPrice: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
  },
  transportCardRoute: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  transportCardEndpoint: {
    alignItems: 'center',
    width: 70,
  },
  transportCardAirport: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 2,
  },
  transportCardTime: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 2,
  },
  transportCardCity: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.6)',
  },
  transportCardMiddle: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  transportCardDuration: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 4,
  },
  transportCardLine: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: 4,
  },
  transportCardLineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  transportCardLinePath: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  transportCardStops: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.7)',
  },
  transportCardButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 46,
    backgroundColor: bookingButtons.inverseBg,
    paddingVertical: 12,
    borderRadius: borderRadius.md,
  },
  transportCardButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: bookingButtons.inverseText,
  },
  // Bookings Sheet
  sheetContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 4,
  },
  sheetTitle: {
    fontFamily: fontFamilies.display,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: fontWeightForPlatform('700'),
    color: '#0f172a',
  },
  sheetClose: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sheetSubtitle: {
    fontSize: 14,
    color: '#475569',
    paddingHorizontal: 24,
    marginBottom: 6,
  },
  sheetDisclosure: {
    fontSize: 12,
    color: '#475569',
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  sheetReferenceNote: {
    fontSize: 13,
    lineHeight: 19,
    color: '#475569',
    marginTop: 6,
  },
  sheetList: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  sheetSeparator: {
    height: 1,
    backgroundColor: '#e2e8f0',
    marginVertical: 12,
  },
  sheetItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  sheetItemInfo: {
    flex: 1,
  },
  sheetItemDay: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary[800],
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  sheetItemTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 2,
  },
  sheetItemPrice: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  sheetItemButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 44,
    backgroundColor: bookingButtons.primaryBg,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: borderRadius.md,
  },
  sheetItemButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: bookingButtons.primaryText,
  },
  sheetEssentialsSection: {
    marginTop: 24,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    gap: 12,
  },
  sheetEssentialsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#143D46',
  },
  sheetEssentialRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sheetEssentialInfo: {
    flex: 1,
  },
  sheetEssentialsDisclosure: {
    fontSize: 12,
    lineHeight: 16,
    color: '#475569',
  },
  dayRouteMeta: {
    fontSize: 13,
    color: '#475569',
    marginTop: 4,
  },
  shiftBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    backgroundColor: '#F0FDFA',
    borderWidth: 1,
    borderColor: '#99F6E4',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  shiftBannerText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '600',
    color: '#134E4A',
  },
  dayActionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  dayActionButton: {
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#f8fafc',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dayActionButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#143D46',
  },
  dayActionButtonAccent: {
    borderColor: '#FDB4AF',
    backgroundColor: '#FFF5F4',
  },
  dayActionButtonAccentText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#9B2D25',
  },
  rationaleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
    marginBottom: 4,
  },
  rationalePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F0FDFA',
    borderWidth: 1,
    borderColor: '#CCFBF1',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  rationaleText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#134E4A',
  },
});
