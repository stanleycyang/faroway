import { Alert } from 'react-native';
import {
  AFFILIATE_DISCLOSURE_SHORT,
  formatAffiliatePartnerName as sharedFormatAffiliatePartnerName,
  itemTypeForAffiliatePartner as sharedItemTypeForAffiliatePartner,
  normalizeAffiliatePartner,
  resolveAffiliatePartnerByUrl,
  type AffiliatePartnerId,
} from '@faroway/constants';
import { isAllowedAffiliateUrl, openAffiliateLink, type TrackClickParams } from '../services/api';
import type { TripEssentialKey, TripEssentialsMap } from './tripTypes';
import { hapticFeedback } from '../utils/haptics';

interface CheckoutCopyInput {
  itemName: string;
  affiliatePartner: string;
  priceLabel?: string;
  cancellationLabel?: string;
}

export interface ConfirmAffiliateOpenParams extends TrackClickParams {
  priceLabel?: string;
  cancellationLabel?: string;
}

export interface TripEssentialOption {
  id: string;
  key: TripEssentialKey;
  title: string;
  subtitle: string;
  partner: AffiliatePartnerId;
  partnerLabel: string;
  url: string;
  icon:
    | 'cellular-outline'
    | 'shield-checkmark-outline'
    | 'car-outline'
    | 'document-text-outline'
    | 'card-outline';
  disclosure: string;
}

const ESSENTIAL_DISPLAY_ORDER: readonly TripEssentialKey[] = [
  'esim',
  'insurance',
  'carRental',
  'visa',
  'fx',
];

const ESSENTIAL_META: Record<
  TripEssentialKey,
  {
    id: string;
    title: string;
    subtitle: string;
    icon: TripEssentialOption['icon'];
  }
> = {
  esim: {
    id: 'essential-esim',
    title: 'Travel eSIM data',
    subtitle: 'Local data plans before you land',
    icon: 'cellular-outline',
  },
  insurance: {
    id: 'essential-insurance',
    title: 'Travel medical coverage',
    subtitle: 'Flexible trip & medical insurance',
    icon: 'shield-checkmark-outline',
  },
  carRental: {
    id: 'essential-car-rental',
    title: 'Compare rental cars',
    subtitle: 'Flexible pickup for your trip dates',
    icon: 'car-outline',
  },
  visa: {
    id: 'essential-visa',
    title: 'Entry & visa check',
    subtitle: 'Verify passport and entry rules',
    icon: 'document-text-outline',
  },
  fx: {
    id: 'essential-fx',
    title: 'Travel money & FX',
    subtitle: 'Low-fee multi-currency spending abroad',
    icon: 'card-outline',
  },
};

/**
 * Convert server-built `GET /api/trips/[id]` essentials into renderable partner options.
 * Strictly renders only configured, allowlisted HTTPS URLs — never bare unmonetized URLs.
 */
export function resolveTripEssentials(essentials?: TripEssentialsMap): TripEssentialOption[] {
  if (!essentials || typeof essentials !== 'object') return [];
  const options: TripEssentialOption[] = [];

  for (const key of ESSENTIAL_DISPLAY_ORDER) {
    const entry = essentials[key];
    if (!entry || entry.configured !== true) continue;
    const url = typeof entry.url === 'string' ? entry.url.trim() : '';
    if (!url || !isAllowedAffiliateUrl(url)) continue;

    const partner = normalizeAffiliatePartner(entry.partner) ?? resolveAffiliatePartnerByUrl(url);
    if (!partner) continue;

    const meta = ESSENTIAL_META[key];
    options.push({
      id: `${meta.id}-${partner}`,
      key,
      title: meta.title,
      subtitle: entry.label?.trim() || meta.subtitle,
      partner,
      partnerLabel: sharedFormatAffiliatePartnerName(partner),
      url,
      icon: meta.icon,
      disclosure: entry.disclosure?.trim() || AFFILIATE_DISCLOSURE_SHORT,
    });
  }

  return options;
}

export function itemTypeForAffiliateActivityType(
  activityType: string
): TrackClickParams['itemType'] {
  switch (activityType) {
    case 'accommodation':
      return 'hotel';
    case 'restaurant':
      return 'restaurant';
    case 'transport':
      return 'transport';
    default:
      return 'activity';
  }
}

export function itemTypeForAffiliatePartner(partner: string): TrackClickParams['itemType'] {
  return sharedItemTypeForAffiliatePartner(partner);
}

export function formatAffiliatePartnerName(partner: string): string {
  return sharedFormatAffiliatePartnerName(partner);
}

export function resolveAffiliatePartnerForItem(url?: string, explicitPartner?: string): string {
  const normalizedExplicit = normalizeAffiliatePartner(explicitPartner);
  if (normalizedExplicit) return normalizedExplicit;
  if (url) {
    const inferred = resolveAffiliatePartnerByUrl(url);
    if (inferred) return inferred;
  }
  const trimmed = explicitPartner?.trim();
  return trimmed || 'partner';
}

export function getBookableItemContextLabel(dayNumber: number, activityType?: string): string {
  if (dayNumber > 0) return `Day ${dayNumber}`;
  if (activityType === 'accommodation') return 'Hotel stay';
  if (activityType === 'transport') return 'Transport';
  return 'Trip option';
}

export function buildAffiliateCheckoutCopy({
  itemName,
  affiliatePartner,
  priceLabel,
  cancellationLabel,
}: CheckoutCopyInput) {
  const partnerName = formatAffiliatePartnerName(affiliatePartner);
  const lines = [
    itemName,
    `Partner: ${partnerName}`,
    priceLabel ? `Estimated price: ${priceLabel}` : 'Final price: confirmed by the partner',
    cancellationLabel || 'Cancellation terms are confirmed by the partner before payment.',
    `Faroway will open ${partnerName} and keep your trip saved here. Availability, payment, and booking changes happen with the partner.`,
    AFFILIATE_DISCLOSURE_SHORT,
  ];

  return {
    title: `Continue to ${partnerName}?`,
    message: lines.join('\n\n'),
    confirmLabel: 'Continue',
  };
}

export function confirmAndOpenAffiliateLink(
  params: ConfirmAffiliateOpenParams,
  openUrl: (url: string) => void | Promise<unknown>
): void {
  if (!isAllowedAffiliateUrl(params.affiliateUrl)) {
    hapticFeedback.warning();
    Alert.alert(
      'Partner Link Unavailable',
      'This partner link could not be verified. Try another booking option from the itinerary.'
    );
    return;
  }

  hapticFeedback.light();

  const { priceLabel, cancellationLabel, ...trackingParams } = params;
  const copy = buildAffiliateCheckoutCopy({
    itemName: params.itemName,
    affiliatePartner: params.affiliatePartner,
    priceLabel,
    cancellationLabel,
  });

  Alert.alert(copy.title, copy.message, [
    { text: 'Not Now', style: 'cancel' },
    {
      text: copy.confirmLabel,
      onPress: () => {
        void openAffiliateLink(trackingParams, openUrl).catch(() => {
          Alert.alert(
            'Couldn’t open partner site',
            'Please try again or check your connection. Your trip stays saved in Faroway.'
          );
        });
      },
    },
  ]);
}
