import { TravelImage } from '../../components/ui/TravelImage';
import { proposedVisitNote } from '@faroway/types';
import { VenueSourceNotice } from '../../components/VenueSourceNotice';
import { durationLabel } from '../durationLabel';
import React from 'react';
import { formatTripDate } from '../tripDate';
import { formatPrice, isAllowedAffiliateUrl } from '@faroway/constants';
import { View, Text as RNText, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import { openInAppBrowserWithFallback } from '../openExternalUrl';
import { reviewSavedTripBooking } from '../savedTripBooking';
import {
  colors,
  borderRadius,
  shadows,
  spacing,
  typography,
  bookingButtons,
} from '../../constants/theme';
import { z } from 'zod';
import {
  TripSummarySchema,
  HeroImageSchema,
  SectionSchema,
  TextSchema,
  HotelCardSchema,
  ItineraryDaySchema,
  ActivityCardSchema,
  RestaurantCardSchema,
  DayTimelineSchema,
  BookingButtonSchema,
  PriceTagSchema,
  RatingStarsSchema,
  MapPreviewSchema,
} from './catalog';

// =============================================================================
// Helper Functions & Streaming Trip Context
// =============================================================================

export const StreamingTripContext = React.createContext<string | undefined>(undefined);

const openPreviewBrowser = async (url: string) => {
  await openInAppBrowserWithFallback(url, {
    presentationStyle: WebBrowser.WebBrowserPresentationStyle?.AUTOMATIC,
    controlsColor: colors.action.primary,
  });
};

function usePreviewBookingAction() {
  const tripId = React.useContext(StreamingTripContext);
  return React.useCallback(
    (options: {
      url: string;
      itemName: string;
      itemType?: 'hotel' | 'activity' | 'restaurant' | 'flight' | 'transport';
      partner?: string;
      price?: number;
      currency?: string;
    }) => {
      if (isAllowedAffiliateUrl(options.url)) {
        // Lazy-require keeps expo-constants / services/api out of preview-only test trees.
        const checkout = require('../affiliateCheckout') as typeof import('../affiliateCheckout');
        const partner = checkout.resolveAffiliatePartnerForItem(options.url, options.partner);
        checkout.confirmAndOpenAffiliateLink(
          {
            itemType: options.itemType ?? checkout.itemTypeForAffiliatePartner(partner),
            itemId: options.itemName,
            itemName: options.itemName,
            affiliatePartner: partner,
            affiliateUrl: options.url,
            tripId,
            price: options.price,
            currency: options.currency,
            source: 'itinerary',
          },
          openPreviewBrowser
        );
        return;
      }
      reviewSavedTripBooking(tripId, openPreviewBrowser);
    },
    [tripId]
  );
}

// =============================================================================
// TripSummary Component
// =============================================================================

type TripSummaryProps = z.infer<typeof TripSummarySchema>;

export const TripSummary: React.FC<TripSummaryProps> = ({
  destination,
  dates,
  travelers,
  budget,
}) => {
  return (
    <View style={styles.tripSummary}>
      <LinearGradient
        colors={[colors.action.primary, colors.primary[800]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.tripSummaryGradient}
      >
        <View style={styles.tripSummaryIcon}>
          <Ionicons name="airplane" size={32} color="#fff" />
        </View>
        <RNText style={styles.tripSummaryDestination}>{destination}</RNText>
        <View style={styles.tripSummaryDetails}>
          <View style={styles.tripSummaryDetail}>
            <Ionicons name="calendar-outline" size={16} color="rgba(255,255,255,0.9)" />
            <RNText style={styles.tripSummaryDetailText}>{dates}</RNText>
          </View>
          <View style={styles.tripSummaryDetail}>
            <Ionicons name="people-outline" size={16} color="rgba(255,255,255,0.9)" />
            <RNText style={styles.tripSummaryDetailText}>
              {travelers} traveler{travelers > 1 ? 's' : ''}
            </RNText>
          </View>
          {budget && (
            <View style={styles.tripSummaryDetail}>
              <Ionicons name="wallet-outline" size={16} color="rgba(255,255,255,0.9)" />
              <RNText style={styles.tripSummaryDetailText}>{budget}</RNText>
            </View>
          )}
        </View>
      </LinearGradient>
    </View>
  );
};

// =============================================================================
// HeroImage Component
// =============================================================================

type HeroImageProps = z.infer<typeof HeroImageSchema>;

export const HeroImage: React.FC<HeroImageProps> = ({ url, alt, overlay = true }) => {
  return (
    <View style={styles.heroImage}>
      <TravelImage source={{ uri: url }} style={styles.heroImageImg} accessibilityLabel={alt} />
      {overlay && (
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.3)']}
          style={styles.heroImageOverlay}
        />
      )}
    </View>
  );
};

// =============================================================================
// Section Component
// =============================================================================

type SectionProps = z.infer<typeof SectionSchema>;

export const Section: React.FC<SectionProps> = ({ title }) => {
  return (
    <View style={styles.section}>
      <View style={styles.sectionLine} />
      <RNText style={styles.sectionTitle}>{title}</RNText>
      <View style={styles.sectionLine} />
    </View>
  );
};

// =============================================================================
// Text Component
// =============================================================================

type TextProps = z.infer<typeof TextSchema>;

export const Text: React.FC<TextProps> = ({ content, variant = 'body' }) => {
  const textStyles = {
    body: styles.textBody,
    caption: styles.textCaption,
    subtitle: styles.textSubtitle,
    title: styles.textTitle,
  };

  return <RNText style={[styles.text, textStyles[variant]]}>{content}</RNText>;
};

// =============================================================================
// HotelCard Component
// =============================================================================

type HotelCardProps = z.infer<typeof HotelCardSchema>;

export const HotelCard: React.FC<HotelCardProps> = ({
  name,
  rating,
  pricePerNight,
  currency,
  image,
  bookingUrl,
  amenities,
  description,
  reviewCount,
}) => {
  return (
    <View style={[styles.card, styles.hotelCard]}>
      {image && <TravelImage source={{ uri: image }} style={styles.hotelCardImage} />}
      <View style={styles.hotelCardContent}>
        <View style={styles.hotelCardHeader}>
          <RNText style={styles.hotelCardName}>{name}</RNText>
          {typeof rating === 'number' && rating > 0 && (
            <View style={styles.hotelCardRating}>
              <Ionicons name="star" size={16} color="#fbbf24" />
              <RNText style={styles.hotelCardRatingText}>{rating.toFixed(1)}</RNText>
              {typeof reviewCount === 'number' && reviewCount > 0 && (
                <RNText style={styles.hotelCardReviewCount}>({reviewCount})</RNText>
              )}
            </View>
          )}
        </View>

        {description && (
          <RNText style={styles.hotelCardDescription} numberOfLines={3}>
            {description}
          </RNText>
        )}

        <View style={styles.hotelCardPrice}>
          <RNText style={styles.hotelCardPriceAmount}>
            {formatPrice(pricePerNight, currency)
              ? `Est. ${formatPrice(pricePerNight, currency)} / night`
              : 'Price unknown'}
          </RNText>
        </View>

        {amenities.length > 0 && (
          <View style={styles.amenitiesContainer}>
            {amenities.slice(0, 6).map((amenity, index) => (
              <View key={index} style={styles.amenityPill}>
                <RNText style={styles.amenityText}>{amenity}</RNText>
              </View>
            ))}
            {amenities.length > 6 && (
              <View style={styles.amenityPill}>
                <RNText style={styles.amenityText}>+{amenities.length - 6} more</RNText>
              </View>
            )}
          </View>
        )}

        {bookingUrl && (
          <View style={styles.hotelCardPreviewNotice}>
            <Ionicons name="information-circle-outline" size={16} color={colors.neutral[600]} />
            <RNText style={styles.hotelCardPreviewNoticeText}>
              Booking details available on your saved trip
            </RNText>
          </View>
        )}
      </View>
    </View>
  );
};

// =============================================================================
// ItineraryDay Component
// =============================================================================

type ItineraryDayProps = z.infer<typeof ItineraryDaySchema>;

export const ItineraryDay: React.FC<ItineraryDayProps> = ({ dayNumber, date, title }) => {
  const formattedDate = formatTripDate(date, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  return (
    <View style={styles.itineraryDay}>
      <View style={styles.itineraryDayBadge}>
        <RNText style={styles.itineraryDayNumber}>Day {dayNumber}</RNText>
      </View>
      <RNText style={styles.itineraryDayDate}>{formattedDate}</RNText>
      <RNText style={styles.itineraryDayTitle}>{title}</RNText>
    </View>
  );
};

// =============================================================================
// ActivityCard Component
// =============================================================================

type ActivityCardProps = z.infer<typeof ActivityCardSchema>;

export const ActivityCard: React.FC<ActivityCardProps> = ({
  source,
  proposedVisitType,
  name,
  description,
  duration,
  price,
  priceStatus,
  currency,
  rating,
  reviewCount,
  image,
  bookingUrl,
  time,
  location,
}) => {
  const visitNote = proposedVisitNote(proposedVisitType);
  const handleBooking = usePreviewBookingAction();
  return (
    <View style={[styles.card, styles.activityCard]}>
      <View style={styles.activityCardTime}>
        <Ionicons name="time-outline" size={16} color={colors.action.primary} />
        <RNText style={styles.activityCardTimeText}>{time}</RNText>
      </View>

      <View style={styles.activityCardBody}>
        {image && <TravelImage source={{ uri: image }} style={styles.activityCardImage} />}
        <View style={styles.activityCardContent}>
          <RNText style={styles.activityCardName}>{name}</RNText>

          {location && (
            <View style={styles.activityCardLocation}>
              <Ionicons name="location-outline" size={14} color={colors.neutral[500]} />
              <RNText style={styles.activityCardLocationText}>{location}</RNText>
            </View>
          )}

          <RNText style={styles.activityCardDescription}>{description}</RNText>
          {visitNote && <RNText style={styles.activityCardDescription}>{visitNote}</RNText>}
          <VenueSourceNotice source={source} />

          <View style={styles.activityCardMeta}>
            <View style={styles.activityCardMetaItem}>
              <Ionicons name="time" size={14} color={colors.neutral[500]} />
              <RNText style={styles.activityCardMetaText}>{durationLabel(duration)}</RNText>
            </View>
            {typeof rating === 'number' && rating > 0 && (
              <View style={styles.activityCardMetaItem}>
                <Ionicons name="star" size={14} color="#fbbf24" />
                <RNText style={styles.activityCardMetaText}>{rating.toFixed(1)}</RNText>
                {typeof reviewCount === 'number' && reviewCount > 0 && (
                  <RNText style={styles.activityCardReviewCount}>({reviewCount})</RNText>
                )}
              </View>
            )}
            <RNText style={styles.activityCardPrice}>
              {priceStatus !== 'unknown' && formatPrice(price, currency)
                ? `Est. ${formatPrice(price, currency)}`
                : 'Price unknown'}
            </RNText>
          </View>

          {bookingUrl && (
            <TouchableOpacity
              style={styles.activityCardButton}
              onPress={() =>
                handleBooking({
                  url: bookingUrl,
                  itemName: name,
                  itemType: 'activity',
                  price: typeof price === 'number' ? price : undefined,
                  currency,
                })
              }
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={`Check availability for ${name}`}
            >
              <RNText style={styles.activityCardButtonText}>Check availability</RNText>
              <Ionicons name="open-outline" size={15} color={bookingButtons.primaryText} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

// =============================================================================
// RestaurantCard Component
// =============================================================================

type RestaurantCardProps = z.infer<typeof RestaurantCardSchema>;

export const RestaurantCard: React.FC<RestaurantCardProps> = ({
  source,
  name,
  cuisine,
  priceLevel,
  priceStatus,
  rating,
  reviewCount,
  image,
  reservationUrl,
  description,
  time,
}) => {
  const handleBooking = usePreviewBookingAction();
  const priceLevelString =
    priceStatus !== 'unknown' && priceLevel ? `Est. ${'$'.repeat(priceLevel)}` : 'Price unknown';

  return (
    <View style={[styles.card, styles.restaurantCard]}>
      {time && (
        <View style={styles.restaurantCardTime}>
          <Ionicons name="restaurant-outline" size={16} color={colors.action.primary} />
          <RNText style={styles.restaurantCardTimeText}>{time}</RNText>
        </View>
      )}

      <View style={styles.restaurantCardBody}>
        {image && <TravelImage source={{ uri: image }} style={styles.restaurantCardImage} />}
        <View style={styles.restaurantCardContent}>
          <RNText style={styles.restaurantCardName}>{name}</RNText>

          <View style={styles.restaurantCardCuisine}>
            <RNText style={styles.restaurantCardCuisineText}>{cuisine}</RNText>
            <RNText style={styles.restaurantCardPriceLevel}>{priceLevelString}</RNText>
          </View>

          {description && <RNText style={styles.restaurantCardDescription}>{description}</RNText>}
          <VenueSourceNotice source={source} />

          {typeof rating === 'number' && rating > 0 && (
            <View style={styles.restaurantCardRating}>
              <Ionicons name="star" size={14} color="#fbbf24" />
              <RNText style={styles.restaurantCardRatingText}>{rating.toFixed(1)}</RNText>
              {typeof reviewCount === 'number' && reviewCount > 0 && (
                <RNText style={styles.restaurantCardReviewCount}>({reviewCount} reviews)</RNText>
              )}
            </View>
          )}

          {reservationUrl && (
            <TouchableOpacity
              style={styles.restaurantCardButton}
              onPress={() =>
                handleBooking({
                  url: reservationUrl,
                  itemName: name,
                  itemType: 'restaurant',
                })
              }
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={`Check reservation options for ${name}`}
            >
              <RNText style={styles.restaurantCardButtonText}>Check availability</RNText>
              <Ionicons name="open-outline" size={15} color={bookingButtons.primaryText} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

// =============================================================================
// DayTimeline Component
// =============================================================================

type DayTimelineProps = z.infer<typeof DayTimelineSchema>;

export const DayTimeline: React.FC<DayTimelineProps> = ({ items }) => {
  const getTypeColor = (type: string) => {
    switch (type) {
      case 'restaurant':
        return '#ef4444';
      case 'transport':
        return '#3b82f6';
      case 'rest':
        return '#8b5cf6';
      default:
        return colors.action.primary;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'restaurant':
        return 'restaurant';
      case 'transport':
        return 'car';
      case 'rest':
        return 'bed';
      default:
        return 'location';
    }
  };

  return (
    <View style={styles.dayTimeline}>
      {items.map((item, index) => (
        <View key={index} style={styles.timelineItem}>
          <View style={styles.timelineTime}>
            <RNText style={styles.timelineTimeText}>{item.time}</RNText>
          </View>
          <View style={styles.timelineDot}>
            <View style={[styles.timelineDotInner, { backgroundColor: getTypeColor(item.type) }]} />
            {index < items.length - 1 && <View style={styles.timelineLine} />}
          </View>
          <View style={styles.timelineContent}>
            <View
              style={[styles.timelineIcon, { backgroundColor: `${getTypeColor(item.type)}15` }]}
            >
              <Ionicons
                name={getTypeIcon(item.type) as React.ComponentProps<typeof Ionicons>['name']}
                size={16}
                color={getTypeColor(item.type)}
              />
            </View>
            <RNText style={styles.timelineTitle}>{item.title}</RNText>
          </View>
        </View>
      ))}
    </View>
  );
};

// =============================================================================
// BookingButton Component
// =============================================================================

type BookingButtonProps = z.infer<typeof BookingButtonSchema>;

export const BookingButton: React.FC<BookingButtonProps> = ({
  label,
  url,
  provider,
  price,
  currency,
}) => {
  const handleBooking = usePreviewBookingAction();
  return (
    <TouchableOpacity
      style={styles.bookingButton}
      onPress={() =>
        handleBooking({
          url,
          itemName: label,
          partner: provider,
          price: typeof price === 'number' ? price : undefined,
          currency,
        })
      }
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <LinearGradient
        colors={[colors.action.primary, colors.primary[800]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.bookingButtonGradient}
      >
        <View style={styles.bookingButtonContent}>
          <RNText style={styles.bookingButtonLabel}>{label}</RNText>
          {provider && <RNText style={styles.bookingButtonProvider}>via {provider}</RNText>}
        </View>
        {formatPrice(price, currency) && (
          <RNText style={styles.bookingButtonPrice}>{formatPrice(price, currency)}</RNText>
        )}
        <Ionicons name="arrow-forward" size={20} color="#fff" />
      </LinearGradient>
    </TouchableOpacity>
  );
};

// =============================================================================
// PriceTag Component
// =============================================================================

type PriceTagProps = z.infer<typeof PriceTagSchema>;

export const PriceTag: React.FC<PriceTagProps> = ({ amount, currency, period }) => {
  return (
    <View style={styles.priceTag}>
      <RNText style={styles.priceTagAmount}>
        {formatPrice(amount, currency) ?? 'Price unknown'}
      </RNText>
      {period && <RNText style={styles.priceTagPeriod}>{period}</RNText>}
    </View>
  );
};

// =============================================================================
// RatingStars Component
// =============================================================================

type RatingStarsProps = z.infer<typeof RatingStarsSchema>;

export const RatingStars: React.FC<RatingStarsProps> = ({ rating, reviewCount }) => {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;

  return (
    <View style={styles.ratingStars}>
      <View style={styles.stars}>
        {[...Array(fullStars)].map((_, i) => (
          <Ionicons key={`full-${i}`} name="star" size={16} color="#fbbf24" />
        ))}
        {hasHalfStar && <Ionicons name="star-half" size={16} color="#fbbf24" />}
        {[...Array(5 - fullStars - (hasHalfStar ? 1 : 0))].map((_, i) => (
          <Ionicons key={`empty-${i}`} name="star-outline" size={16} color="#fbbf24" />
        ))}
      </View>
      <RNText style={styles.ratingValue}>{rating.toFixed(1)}</RNText>
      {typeof reviewCount === 'number' && reviewCount > 0 && (
        <RNText style={styles.reviewCount}>({reviewCount.toLocaleString()} reviews)</RNText>
      )}
    </View>
  );
};

// =============================================================================
// MapPreview Component
// =============================================================================

type MapPreviewProps = z.infer<typeof MapPreviewSchema>;

export const MapPreview: React.FC<MapPreviewProps> = ({
  markers,
  center: _center,
  zoom: _zoom = 13,
}) => {
  if (!markers.length) return null;
  const previewNames = markers
    .slice(0, 3)
    .map((marker) => marker.label)
    .filter(Boolean);

  return (
    <View style={styles.mapPreview}>
      <View style={styles.mapPreviewOverlay}>
        <Ionicons name="location" size={20} color={colors.action.primary} />
        <RNText style={styles.mapPreviewLabel}>
          {markers.length} mapped stop{markers.length === 1 ? '' : 's'}
          {previewNames.length > 0 ? ` · ${previewNames.join(', ')}` : ''}
        </RNText>
      </View>
    </View>
  );
};

// =============================================================================
// Component Registry
// =============================================================================

export const registry = {
  TripSummary,
  HeroImage,
  Section,
  Text,
  HotelCard,
  ItineraryDay,
  ActivityCard,
  RestaurantCard,
  DayTimeline,
  BookingButton,
  PriceTag,
  RatingStars,
  MapPreview,
};

// =============================================================================
// Styles
// =============================================================================

const styles = StyleSheet.create({
  // TripSummary
  tripSummary: {
    marginVertical: spacing.md,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    ...shadows.md,
  },
  tripSummaryGradient: {
    padding: spacing.lg,
    alignItems: 'center',
  },
  tripSummaryIcon: {
    marginBottom: spacing.sm,
  },
  tripSummaryDestination: {
    ...typography.h1,
    color: '#fff',
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  tripSummaryDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.md,
  },
  tripSummaryDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  tripSummaryDetailText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
    fontWeight: '500',
  },

  // HeroImage
  heroImage: {
    height: 250,
    marginVertical: spacing.md,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
  },
  heroImageImg: {
    width: '100%',
    height: '100%',
  },
  heroImageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
  },

  // Section
  section: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.lg,
    gap: spacing.sm,
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.neutral[200],
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.neutral[900],
    textTransform: 'uppercase',
    letterSpacing: 1,
  },

  // Text
  text: {
    marginVertical: spacing.xs,
  },
  textBody: {
    ...typography.body,
    color: colors.neutral[700],
  },
  textCaption: {
    ...typography.caption,
    color: colors.neutral[500],
  },
  textSubtitle: {
    ...typography.bodySmall,
    color: colors.neutral[600],
    fontWeight: '600',
  },
  textTitle: {
    ...typography.h3,
    color: colors.neutral[900],
  },

  // Shared Card
  card: {
    backgroundColor: '#fff',
    borderRadius: borderRadius.lg,
    marginVertical: spacing.md,
    overflow: 'hidden',
    ...shadows.md,
  },

  // HotelCard
  hotelCard: {},
  hotelCardImage: {
    width: '100%',
    height: 200,
  },
  hotelCardContent: {
    padding: spacing.md,
  },
  hotelCardHeader: {
    marginBottom: spacing.sm,
  },
  hotelCardName: {
    ...typography.h2,
    color: colors.neutral[900],
    marginBottom: spacing.xs,
  },
  hotelCardRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  hotelCardRatingText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.neutral[700],
  },
  hotelCardReviewCount: {
    fontSize: 14,
    color: colors.neutral[500],
  },
  hotelCardDescription: {
    ...typography.body,
    color: colors.neutral[600],
    marginBottom: spacing.md,
  },
  hotelCardPrice: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: spacing.md,
  },
  hotelCardPriceLabel: {
    fontSize: 14,
    color: colors.neutral[500],
    marginRight: spacing.xs,
  },
  hotelCardPriceAmount: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.neutral[600],
  },
  hotelCardPricePeriod: {
    fontSize: 14,
    color: colors.neutral[500],
    marginLeft: spacing.xs,
  },
  hotelCardPreviewNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xs,
  },
  hotelCardPreviewNoticeText: {
    fontSize: 13,
    color: colors.neutral[600],
    flex: 1,
  },
  amenitiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  amenityPill: {
    backgroundColor: colors.neutral[100],
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  amenityText: {
    fontSize: 12,
    color: colors.neutral[700],
    fontWeight: '500',
  },
  hotelCardButton: {
    borderRadius: borderRadius.md,
    overflow: 'hidden',
  },
  hotelCardButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  hotelCardButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },

  // ItineraryDay
  itineraryDay: {
    marginVertical: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 2,
    borderBottomColor: colors.action.primary,
  },
  itineraryDayBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.action.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    marginBottom: spacing.xs,
  },
  itineraryDayNumber: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  itineraryDayDate: {
    fontSize: 14,
    color: colors.neutral[500],
    marginBottom: spacing.xs,
  },
  itineraryDayTitle: {
    ...typography.h2,
    color: colors.neutral[900],
  },

  // ActivityCard
  activityCard: {},
  activityCardTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.sm,
    backgroundColor: colors.primary[50],
    borderBottomWidth: 1,
    borderBottomColor: colors.primary[100],
  },
  activityCardTimeText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary[700],
  },
  activityCardBody: {
    gap: 12,
    padding: spacing.md,
  },
  activityCardImage: {
    width: '100%',
    height: 140,
    borderRadius: borderRadius.md,
    marginRight: spacing.md,
  },
  activityCardContent: {
    flex: 1,
  },
  activityCardName: {
    ...typography.h3,
    color: colors.neutral[900],
    marginBottom: spacing.xs,
  },
  activityCardLocation: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  activityCardLocationText: {
    flexShrink: 1,
    fontSize: 12,
    color: colors.neutral[500],
  },
  activityCardDescription: {
    ...typography.bodySmall,
    color: colors.neutral[600],
    marginBottom: spacing.sm,
  },
  activityCardMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  activityCardMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  activityCardMetaText: {
    fontSize: 12,
    color: colors.neutral[600],
  },
  activityCardReviewCount: {
    fontSize: 12,
    color: colors.neutral[500],
  },
  activityCardPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.neutral[600],
  },
  activityCardButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: 44,
    backgroundColor: bookingButtons.primaryBg,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
  },
  activityCardButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: bookingButtons.primaryText,
  },

  // RestaurantCard
  restaurantCard: {},
  restaurantCardTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.sm,
    backgroundColor: '#fef2f2',
    borderBottomWidth: 1,
    borderBottomColor: '#fecaca',
  },
  restaurantCardTimeText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary[800],
  },
  restaurantCardBody: {
    gap: 12,
    padding: spacing.md,
  },
  restaurantCardImage: {
    width: '100%',
    height: 140,
    borderRadius: borderRadius.md,
    marginRight: spacing.md,
  },
  restaurantCardContent: {
    flex: 1,
  },
  restaurantCardName: {
    ...typography.h3,
    color: colors.neutral[900],
    marginBottom: spacing.xs,
  },
  restaurantCardCuisine: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  restaurantCardCuisineText: {
    flexShrink: 1,
    fontSize: 14,
    color: colors.neutral[600],
  },
  restaurantCardPriceLevel: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.neutral[600],
  },
  restaurantCardDescription: {
    ...typography.bodySmall,
    color: colors.neutral[600],
    marginBottom: spacing.sm,
  },
  restaurantCardRating: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  restaurantCardRatingText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.neutral[700],
  },
  restaurantCardReviewCount: {
    fontSize: 13,
    color: colors.neutral[500],
  },
  restaurantCardButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: 44,
    backgroundColor: bookingButtons.primaryBg,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
  },
  restaurantCardButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: bookingButtons.primaryText,
  },

  // DayTimeline
  dayTimeline: {
    marginVertical: spacing.md,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  timelineTime: {
    minWidth: 48,
    flexShrink: 0,
    paddingTop: spacing.xs,
  },
  timelineTimeText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.neutral[500],
  },
  timelineDot: {
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
  },
  timelineDotInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: colors.neutral[200],
    marginTop: spacing.xs,
  },
  timelineContent: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingBottom: spacing.lg,
  },
  timelineIcon: {
    width: 32,
    height: 32,
    flexShrink: 0,
    borderRadius: borderRadius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timelineTitle: {
    ...typography.body,
    color: colors.neutral[800],
    flex: 1,
  },

  // BookingButton
  bookingButton: {
    marginVertical: spacing.md,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    ...shadows.md,
  },
  bookingButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  bookingButtonContent: {
    flex: 1,
  },
  bookingButtonLabel: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  bookingButtonProvider: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
  },
  bookingButtonPrice: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '800',
    marginRight: spacing.md,
  },

  // PriceTag
  priceTag: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.xs,
  },
  priceTagAmount: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.primary[800],
  },
  priceTagPeriod: {
    fontSize: 14,
    color: colors.neutral[500],
  },

  // RatingStars
  ratingStars: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  stars: {
    flexDirection: 'row',
    gap: 2,
  },
  ratingValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.neutral[700],
  },
  reviewCount: {
    fontSize: 14,
    color: colors.neutral[500],
  },

  // MapPreview
  mapPreview: {
    height: 200,
    marginVertical: spacing.md,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    ...shadows.md,
  },
  mapPreviewPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.neutral[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapPreviewPlaceholderText: {
    marginTop: spacing.sm,
    fontSize: 14,
    color: colors.neutral[500],
    fontWeight: '500',
  },
  mapPreviewOverlay: {
    position: 'absolute',
    bottom: spacing.md,
    left: spacing.md,
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    ...shadows.sm,
  },
  mapPreviewLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.neutral[900],
  },
});
