import { Platform } from 'react-native';

/**
 * Canonical Faroway font families (brand/BRAND.md).
 * Bundled static OFL TTF weights in `apps/mobile/assets/fonts/` so offline launches
 * never depend on remote font hosts and render accurate weights on both iOS and Android.
 */
export const FONT_FAMILIES = {
  sans: 'PlusJakartaSans-Regular',
  sansMedium: 'PlusJakartaSans-Medium',
  sansSemiBold: 'PlusJakartaSans-SemiBold',
  sansBold: 'PlusJakartaSans-Bold',
  sansExtraBold: 'PlusJakartaSans-ExtraBold',
  display: 'PlayfairDisplay-Bold',
  displaySemiBold: 'PlayfairDisplay-SemiBold',
  displayItalic: 'PlayfairDisplay-BoldItalic',
} as const;

export const FONT_SOURCES = {
  [FONT_FAMILIES.sans]: require('../assets/fonts/PlusJakartaSans-Regular.ttf'),
  [FONT_FAMILIES.sansMedium]: require('../assets/fonts/PlusJakartaSans-Medium.ttf'),
  [FONT_FAMILIES.sansSemiBold]: require('../assets/fonts/PlusJakartaSans-SemiBold.ttf'),
  [FONT_FAMILIES.sansBold]: require('../assets/fonts/PlusJakartaSans-Bold.ttf'),
  [FONT_FAMILIES.sansExtraBold]: require('../assets/fonts/PlusJakartaSans-ExtraBold.ttf'),
  [FONT_FAMILIES.display]: require('../assets/fonts/PlayfairDisplay-Bold.ttf'),
  [FONT_FAMILIES.displaySemiBold]: require('../assets/fonts/PlayfairDisplay-SemiBold.ttf'),
  [FONT_FAMILIES.displayItalic]: require('../assets/fonts/PlayfairDisplay-BoldItalic.ttf'),
} as const;

export const FONT_LOAD_TIMEOUT_MS = 1500;

export const SYSTEM_FONT_FALLBACKS = {
  sans: Platform.select({
    ios: 'System',
    android: 'sans-serif',
    web: '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif',
    default: 'sans-serif',
  }),
  display: Platform.select({
    ios: 'Georgia',
    android: 'serif',
    web: '"Playfair Display", Georgia, serif',
    default: 'serif',
  }),
} as const;
