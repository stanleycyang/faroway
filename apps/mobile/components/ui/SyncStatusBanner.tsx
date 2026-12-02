/**
 * SyncStatusBanner
 * Shows sync status indicators (offline mode, syncing, pending changes)
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSyncStatus, useNetworkStatus } from '../../hooks/useOfflineSync';
import { syncService } from '../../lib/offline';
import { useReduceMotion } from '../../hooks/useReduceMotion';
import { USE_NATIVE_DRIVER } from '../../lib/animation';

interface SyncStatusBannerProps {
  /**
   * Show only when offline or has pending changes
   * @default true
   */
  autoHide?: boolean;
  /**
   * Position of the banner
   * @default 'top'
   */
  position?: 'top' | 'bottom';
  /**
   * Allow manual sync trigger
   * @default true
   */
  allowManualSync?: boolean;
  /**
   * Safe-area top inset when rendered at the top of the screen
   */
  topInset?: number;
  /**
   * Safe-area bottom inset when rendered at the bottom of the screen
   */
  bottomInset?: number;
}

export function SyncStatusBanner({
  autoHide = true,
  position = 'top',
  allowManualSync = true,
  topInset = 0,
  bottomInset = 0,
}: SyncStatusBannerProps) {
  const { isOffline } = useNetworkStatus();
  const { status, pendingCount, isSyncing, hasPending } = useSyncStatus();
  const reduceMotion = useReduceMotion();

  const translateY = useRef(new Animated.Value(-100)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  // Determine if banner should be visible
  const shouldShow = !autoHide || isOffline || hasPending || status === 'syncing';

  useEffect(() => {
    if (reduceMotion) {
      translateY.setValue(0);
      opacity.setValue(shouldShow ? 1 : 0);
      return;
    }

    Animated.parallel([
      Animated.timing(translateY, {
        toValue: shouldShow ? 0 : position === 'top' ? -100 : 100,
        duration: 300,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(opacity, {
        toValue: shouldShow ? 1 : 0,
        duration: 300,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
  }, [opacity, position, reduceMotion, shouldShow, translateY]);

  const handleManualSync = async () => {
    if (!isSyncing) {
      await syncService.sync(true);
    }
  };

  // Get banner content based on state
  const getBannerContent = () => {
    if (isOffline) {
      return {
        icon: 'cloud-offline-outline' as const,
        text: "You're offline",
        subtext: hasPending ? `${pendingCount} changes pending` : 'Changes will sync when online',
        color: '#9A3412', // high-contrast burnt orange (>= 4.5:1 on tint)
        bgColor: 'rgba(249, 115, 22, 0.15)',
      };
    }

    if (isSyncing) {
      return {
        icon: 'sync' as const,
        text: 'Syncing…',
        subtext: hasPending ? `${pendingCount} items remaining` : '',
        color: '#3730A3', // high-contrast indigo (>= 4.5:1 on tint)
        bgColor: 'rgba(99, 102, 241, 0.15)',
        showSpinner: true,
      };
    }

    if (hasPending) {
      return {
        icon: 'cloud-upload-outline' as const,
        text: `${pendingCount} pending ${pendingCount === 1 ? 'change' : 'changes'}`,
        subtext: 'Tap to sync now',
        color: '#92400E', // high-contrast amber (>= 4.5:1 on tint)
        bgColor: 'rgba(245, 158, 11, 0.15)',
        canSync: true,
      };
    }

    if (status === 'error') {
      return {
        icon: 'warning-outline' as const,
        text: 'Sync failed',
        subtext: 'Tap to retry',
        color: '#B91C1C', // high-contrast red (>= 4.5:1 on tint)
        bgColor: 'rgba(239, 68, 68, 0.15)',
        canSync: true,
      };
    }

    // Success or idle - don't show anything if autoHide
    return {
      icon: 'checkmark-circle-outline' as const,
      text: 'All changes synced',
      subtext: '',
      color: '#166534', // high-contrast green (>= 4.5:1 on tint)
      bgColor: 'rgba(34, 197, 94, 0.15)',
    };
  };

  const content = getBannerContent();

  if (!shouldShow && autoHide) {
    return null;
  }

  return (
    <Animated.View
      accessibilityLiveRegion="polite"
      accessibilityLabel={[content.text, content.subtext].filter(Boolean).join('. ')}
      style={[
        styles.container,
        position === 'bottom'
          ? [styles.bottomPosition, { paddingBottom: Math.max(bottomInset, 12) }]
          : { paddingTop: Math.max(topInset + 6, 10) },
        {
          backgroundColor: content.bgColor,
          transform: [{ translateY }],
          opacity,
        },
      ]}
    >
      <TouchableOpacity
        style={styles.content}
        onPress={content.canSync && allowManualSync ? handleManualSync : undefined}
        disabled={!content.canSync || !allowManualSync || isSyncing}
        activeOpacity={content.canSync ? 0.7 : 1}
        accessibilityRole={content.canSync && allowManualSync ? 'button' : undefined}
        accessibilityLabel={
          content.canSync && allowManualSync
            ? `${content.text}. ${content.subtext}. Activate to sync.`
            : content.text
        }
      >
        <View style={styles.iconContainer}>
          {content.showSpinner ? (
            <ActivityIndicator size="small" color={content.color} />
          ) : (
            <Ionicons name={content.icon} size={20} color={content.color} />
          )}
        </View>

        <View style={styles.textContainer}>
          <Text style={[styles.mainText, { color: content.color }]}>{content.text}</Text>
          {content.subtext ? (
            <Text style={[styles.subText, { color: content.color }]}>{content.subtext}</Text>
          ) : null}
        </View>

        {content.canSync && allowManualSync && !isSyncing && (
          <Ionicons
            name="refresh-outline"
            size={20}
            color={content.color}
            style={styles.actionIcon}
          />
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

/**
 * Compact sync indicator for headers/toolbars
 */
export function SyncIndicator() {
  const { isOffline } = useNetworkStatus();
  const { isSyncing, hasPending, pendingCount } = useSyncStatus();

  if (!isOffline && !isSyncing && !hasPending) {
    return null;
  }

  const indicatorLabel = isSyncing
    ? 'Syncing changes'
    : isOffline
      ? 'Offline'
      : `${pendingCount} pending ${pendingCount === 1 ? 'change' : 'changes'}`;

  return (
    <View style={styles.indicator} accessible accessibilityLabel={indicatorLabel}>
      {isSyncing ? (
        <ActivityIndicator size="small" color="#3730A3" />
      ) : isOffline ? (
        <Ionicons name="cloud-offline-outline" size={16} color="#9A3412" />
      ) : hasPending ? (
        <View style={styles.pendingBadge}>
          <Ionicons name="cloud-upload-outline" size={14} color="#92400E" />
          <Text style={styles.pendingCount}>{pendingCount}</Text>
        </View>
      ) : null}
    </View>
  );
}

/**
 * Offline badge for list items
 */
interface OfflineBadgeProps {
  isPending?: boolean;
  isLocal?: boolean;
}

export function OfflineBadge({ isPending, isLocal }: OfflineBadgeProps) {
  if (!isPending && !isLocal) return null;

  return (
    <View
      style={[
        styles.badge,
        isPending && styles.pendingBadgeSmall,
        isLocal && styles.localBadgeSmall,
      ]}
    >
      <Ionicons
        name={isPending ? 'time-outline' : 'phone-portrait-outline'}
        size={10}
        color="#fff"
      />
      <Text style={styles.badgeText}>{isPending ? 'Pending' : 'Local'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  bottomPosition: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
    paddingTop: 12,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  iconContainer: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  textContainer: {
    flex: 1,
  },
  mainText: {
    fontSize: 14,
    fontWeight: '600',
  },
  subText: {
    fontSize: 12,
    marginTop: 2,
  },
  actionIcon: {
    marginLeft: 8,
  },
  indicator: {
    padding: 4,
  },
  pendingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  pendingCount: {
    fontSize: 10,
    fontWeight: '600',
    color: '#92400E',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 4,
  },
  pendingBadgeSmall: {
    backgroundColor: '#B45309',
  },
  localBadgeSmall: {
    backgroundColor: '#4338CA',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#fff',
  },
});
