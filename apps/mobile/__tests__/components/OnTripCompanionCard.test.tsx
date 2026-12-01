import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { AFFILIATE_DISCLOSURE_SHORT } from '@faroway/constants';

const mockConfirmAndOpenAffiliateLink = jest.fn();

jest.mock('react-native', () => ({
  View: 'View',
  Text: 'Text',
  TouchableOpacity: 'TouchableOpacity',
  ScrollView: 'ScrollView',
  Modal: 'Modal',
  Alert: { alert: jest.fn() },
  Linking: { openURL: jest.fn() },
  Platform: { OS: 'ios' },
  StyleSheet: { create: (s: unknown) => s },
}));
jest.mock('react-native-safe-area-context', () => ({ SafeAreaView: 'SafeAreaView' }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: 'Icon' }));
jest.mock('expo-web-browser', () => ({
  openBrowserAsync: jest.fn(),
  WebBrowserPresentationStyle: { AUTOMATIC: 'automatic' },
}));
jest.mock('../../utils/haptics', () => ({
  hapticFeedback: { light: jest.fn(), selection: jest.fn() },
}));
jest.mock('../../services/api', () => {
  const { isAllowedAffiliateUrl } = jest.requireActual('@faroway/constants');
  return { isAllowedAffiliateUrl };
});
jest.mock('../../hooks/useReduceMotion', () => ({ useReduceMotion: () => true }));
jest.mock('../../lib/affiliateCheckout', () => {
  const actual = jest.requireActual('../../lib/affiliateCheckout');
  return {
    ...actual,
    confirmAndOpenAffiliateLink: (...args: unknown[]) => mockConfirmAndOpenAffiliateLink(...args),
  };
});

import { OnTripCompanionCard } from '../../components/trip/OnTripCompanionCard';
import type { Trip } from '../../lib/tripTypes';

const trip: Trip = {
  id: '11111111-1111-4111-8111-111111111111',
  destination: 'Paris',
  country: 'France',
  startDate: '2099-06-01',
  endDate: '2099-06-04',
  travelers: 2,
  travelerType: 'couple',
  vibes: ['culture'],
  coverImage: '',
  createdAt: '2026-10-01',
  status: 'planned',
  essentials: {
    esim: {
      partner: 'airalo',
      label: 'Get France eSIM data on Airalo',
      vertical: 'esim',
      url: 'https://www.airalo.com/france-esim?ref=faroway',
      configured: true,
      isSearchFallback: true,
      disclosure: AFFILIATE_DISCLOSURE_SHORT,
    },
    insurance: {
      partner: 'safetywing',
      label: 'Get travel medical insurance with SafetyWing',
      vertical: 'insurance',
      url: 'https://safetywing.com/nomad-insurance/?referenceID=faroway-ref',
      configured: true,
      isSearchFallback: false,
      disclosure: AFFILIATE_DISCLOSURE_SHORT,
    },
    carRental: {
      partner: 'discovercars',
      label: 'Compare rental cars on DiscoverCars',
      vertical: 'cars',
      url: 'https://www.discovercars.com/?location=Paris',
      configured: false,
      isSearchFallback: true,
      disclosure: AFFILIATE_DISCLOSURE_SHORT,
    },
  },
  days: [
    {
      dayNumber: 1,
      date: '2099-06-01',
      theme: 'Museums',
      activities: [
        {
          id: 'act-louvre',
          time: 'Morning',
          title: 'Louvre Museum',
          description: 'Art collection',
          location: 'Paris',
          duration: '2 hours',
          type: 'attraction',
          price: 'USD 30',
          bookingUrl: 'https://www.viator.com/tours/Paris/Louvre',
          affiliatePartner: 'viator',
        },
      ],
    },
  ],
};

describe('OnTripCompanionCard monetization & essentials', () => {
  beforeEach(() => {
    Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
    jest.clearAllMocks();
  });

  it('routes flagged readiness stops and configured server essentials through onStartHandoff and omits unconfigured items', async () => {
    const onStartHandoff = jest.fn();
    let tree!: ReactTestRenderer;
    await act(async () => {
      tree = create(
        <OnTripCompanionCard
          trip={trip}
          selectedDayIndex={0}
          scheduleShiftMinutes={0}
          onShiftSchedule={jest.fn()}
          onTriggerRainSwap={jest.fn()}
          onStartHandoff={onStartHandoff}
        />
      );
    });

    const toggleChecklist = tree.root.findByProps({
      accessibilityLabel: 'View advance-booking checklist',
    });
    await act(async () => toggleChecklist.props.onPress());

    const json = JSON.stringify(tree.toJSON());
    expect(json).toContain('Trip essentials');
    expect(json).toContain('Airalo');
    expect(json).toContain('SafetyWing');
    expect(json).not.toContain('DiscoverCars');
    expect(json).toContain(AFFILIATE_DISCLOSURE_SHORT);

    const stopBtn = tree.root.findByProps({
      accessibilityLabel: 'Check options for Louvre Museum',
    });
    await act(async () => stopBtn.props.onPress());
    expect(onStartHandoff).toHaveBeenCalledWith(
      expect.objectContaining({
        itemId: 'act-louvre',
        affiliatePartner: 'viator',
        affiliateUrl: 'https://www.viator.com/tours/Paris/Louvre',
        source: 'booking_checklist',
      })
    );

    const insuranceBtn = tree.root.findByProps({
      accessibilityLabel: 'Travel medical coverage via SafetyWing',
    });
    await act(async () => insuranceBtn.props.onPress());
    expect(onStartHandoff).toHaveBeenCalledWith(
      expect.objectContaining({
        affiliatePartner: 'safetywing',
        affiliateUrl: 'https://safetywing.com/nomad-insurance/?referenceID=faroway-ref',
        source: 'on_trip',
      })
    );
    expect(mockConfirmAndOpenAffiliateLink).not.toHaveBeenCalled();

    await act(async () => tree.unmount());
  });

  it('hides Trip essentials strip when server provides no configured essentials', async () => {
    let tree!: ReactTestRenderer;
    await act(async () => {
      tree = create(
        <OnTripCompanionCard
          trip={{ ...trip, essentials: undefined }}
          selectedDayIndex={0}
          scheduleShiftMinutes={0}
          onShiftSchedule={jest.fn()}
          onTriggerRainSwap={jest.fn()}
        />
      );
    });

    expect(JSON.stringify(tree.toJSON())).not.toContain('Trip essentials');
    await act(async () => tree.unmount());
  });
});
