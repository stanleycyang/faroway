import { View, Text, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
const useOptionalSafeAreaInsets =
  typeof useSafeAreaInsets === 'function'
    ? useSafeAreaInsets
    : () => ({ top: 0, right: 0, bottom: 0, left: 0 });
import { Ionicons } from '@expo/vector-icons';
import { usePromptStore } from '../stores/promptStore';
import {
  colors,
  borderRadius,
  shadows,
  fontFamilies,
  fontWeightForPlatform,
  travel,
} from '../constants/theme';
import { requestStoreReview } from '../lib/storeReview';
import { useReduceMotion } from '../hooks/useReduceMotion';

interface RatingPromptProps {
  visible: boolean;
  tripCount?: number;
  onClose: () => void;
}

export function RatingPrompt({ visible, tripCount, onClose }: RatingPromptProps) {
  const { markRatingPrompted, markRated } = usePromptStore();
  const reduceMotion = useReduceMotion();
  const insets = useOptionalSafeAreaInsets();

  const handleRate = async () => {
    const result = await requestStoreReview();
    if (result.destination === 'native' || result.destination === 'store') {
      markRated();
    } else {
      markRatingPrompted();
    }
    onClose();
  };

  const handleMaybeLater = () => {
    markRatingPrompted();
    onClose();
  };

  const handleDontAskAgain = () => {
    markRated();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType={reduceMotion ? 'none' : 'slide'}
      statusBarTranslucent
      onRequestClose={handleMaybeLater}
    >
      <View style={styles.overlay}>
        <View
          style={[styles.bottomSheet, { paddingBottom: Math.max(insets.bottom, 20) }]}
          accessibilityViewIsModal
        >
          {/* Handle */}
          <View style={styles.handle} />

          <View style={styles.content}>
            {/* Icon */}
            <View style={styles.iconContainer}>
              <Ionicons name="star" size={32} color="#B45309" />
            </View>

            {/* Title & Subtitle */}
            <Text style={styles.title} accessibilityRole="header">
              Enjoying Faroway?
            </Text>
            <Text style={styles.subtitle}>
              {tripCount && tripCount > 1
                ? `You've planned ${tripCount} trips with us!`
                : "We'd love to hear what you think"}
            </Text>

            {/* Rate Button */}
            <TouchableOpacity
              style={styles.rateButton}
              onPress={handleRate}
              activeOpacity={0.9}
              accessibilityRole="button"
            >
              <Text style={styles.rateButtonText}>Rate Faroway</Text>
            </TouchableOpacity>

            {/* Maybe Later */}
            <TouchableOpacity
              style={styles.maybeLaterButton}
              onPress={handleMaybeLater}
              accessibilityRole="button"
            >
              <Text style={styles.maybeLaterText}>Maybe Later</Text>
            </TouchableOpacity>

            {/* Don't Ask Again */}
            <TouchableOpacity
              style={styles.dontAskButton}
              onPress={handleDontAskAgain}
              accessibilityRole="button"
            >
              <Text style={styles.dontAskText}>Don't Ask Again</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  bottomSheet: {
    backgroundColor: travel.paperBg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    paddingBottom: 24,
    ...shadows.lg,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: '#CBD5E1',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },
  content: {
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  iconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontFamily: fontFamilies.display,
    fontSize: 26,
    lineHeight: 32,
    fontWeight: fontWeightForPlatform('700'),
    color: travel.ink,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: travel.muted,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  rateButton: {
    width: '100%',
    minHeight: 50,
    backgroundColor: colors.action.primary,
    paddingVertical: 15,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  rateButtonText: {
    fontFamily: fontFamilies.sansBold,
    fontSize: 16,
    fontWeight: fontWeightForPlatform('700'),
    color: '#FFFFFF',
  },
  maybeLaterButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingVertical: 10,
    marginBottom: 4,
  },
  maybeLaterText: {
    fontSize: 15,
    color: travel.ocean,
    fontWeight: '600',
  },
  dontAskButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingVertical: 8,
  },
  dontAskText: {
    fontSize: 13,
    color: travel.muted,
    fontWeight: '500',
  },
});
