import type { TextStyle, ViewStyle } from 'react-native';

function isAndroidRuntime(): boolean {
  try {
    // Lazy require keeps theme.ts importable from pure-Node unit tests without RN mocks.
    const rn = require('react-native') as { Platform?: { OS?: string } };
    return rn?.Platform?.OS === 'android';
  } catch {
    return false;
  }
}

/**
 * On Android, pairing static per-weight TTF `fontFamily` names with numeric
 * `fontWeight` breaks font matching and falls back to system Roboto.
 */
export function fontWeightForPlatform(
  weight: NonNullable<TextStyle['fontWeight']>
): TextStyle['fontWeight'] {
  return isAndroidRuntime() ? undefined : weight;
}

export const colors = {
  action: {
    primary: '#C03A31',
    primaryEnd: '#A8362D',
    onPrimary: '#FFFFFF',
  },
  primary: {
    50: '#FFF5F4',
    100: '#FFE4E1',
    200: '#FDB4AF',
    300: '#FA8C84',
    400: '#F97066',
    500: '#F97066',
    600: '#E04D43',
    700: '#C03A31',
    800: '#9B2D25',
    900: '#7A241E',
  },
  accent: {
    50: '#F0FDFA',
    100: '#CCFBF1',
    200: '#99F6E4',
    300: '#5EEAD4',
    400: '#2DD4BF',
    500: '#14B8A6',
    600: '#0D9488',
    700: '#0F766E',
  },
  surface: {
    50: '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    300: '#cbd5e1',
    400: '#94a3b8',
    500: '#64748b',
    600: '#475569',
    700: '#1e293b',
    800: '#111827',
    900: '#0a0a0a',
    950: '#050505',
  },
  neutral: {
    50: '#fafafa',
    100: '#f5f5f5',
    200: '#e5e5e5',
    300: '#d4d4d4',
    400: '#a3a3a3',
    500: '#737373',
    600: '#525252',
    700: '#404040',
    800: '#262626',
    900: '#171717',
    950: '#0a0a0a',
  },
  success: '#22c55e',
  warning: '#f59e0b',
  error: '#ef4444',
  info: '#3b82f6',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
};

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const fontFamilies = {
  sans: 'PlusJakartaSans-Regular',
  sansMedium: 'PlusJakartaSans-Medium',
  sansSemiBold: 'PlusJakartaSans-SemiBold',
  sansBold: 'PlusJakartaSans-Bold',
  sansExtraBold: 'PlusJakartaSans-ExtraBold',
  display: 'PlayfairDisplay-Bold',
  displaySemiBold: 'PlayfairDisplay-SemiBold',
  displayItalic: 'PlayfairDisplay-BoldItalic',
} as const;

export const bookingButtons = {
  primaryBg: '#C03A31',
  primaryText: '#FFFFFF',
  oceanGradient: ['#143D46', '#0F2E35'] as const,
  inverseBg: '#FFFFFF',
  inverseText: '#143D46',
} as const;

export const typography = {
  h1: {
    fontFamily: fontFamilies.display,
    fontSize: 32,
    fontWeight: fontWeightForPlatform('700'),
    lineHeight: 40,
  },
  h2: {
    fontFamily: fontFamilies.displaySemiBold,
    fontSize: 24,
    fontWeight: fontWeightForPlatform('600'),
    lineHeight: 32,
  },
  h3: {
    fontFamily: fontFamilies.displaySemiBold,
    fontSize: 20,
    fontWeight: fontWeightForPlatform('600'),
    lineHeight: 28,
  },
  body: {
    fontFamily: fontFamilies.sans,
    fontSize: 16,
    fontWeight: fontWeightForPlatform('400'),
    lineHeight: 24,
  },
  bodySmall: {
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    fontWeight: fontWeightForPlatform('400'),
    lineHeight: 20,
  },
  caption: {
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    fontWeight: fontWeightForPlatform('400'),
    lineHeight: 16,
  },
};

const createShadow = (boxShadow: string, nativeStyle: ViewStyle): ViewStyle =>
  typeof document === 'undefined' ? nativeStyle : { boxShadow };

export const shadows: Record<'sm' | 'md' | 'lg' | 'glow', ViewStyle> = {
  sm: createShadow('0 1px 4px rgba(24, 43, 49, 0.06)', {
    shadowColor: '#182B31',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  }),
  md: createShadow('0 4px 12px rgba(24, 43, 49, 0.08)', {
    shadowColor: '#182B31',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
  }),
  lg: createShadow('0 8px 24px rgba(24, 43, 49, 0.10)', {
    shadowColor: '#182B31',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 8,
  }),
  glow: createShadow('0 0 16px rgba(250, 140, 132, 0.35)', {
    shadowColor: '#FA8C84',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 6,
  }),
};

// Glassmorphism helper values
export const glass = {
  light: {
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderColor: '#e2e8f0',
    borderWidth: 1,
  },
  medium: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderColor: '#cbd5e1',
    borderWidth: 1,
  },
  dark: {
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
  },
};

// Travel surfaces: photography leads, quiet chrome supports the itinerary.
export const travel = {
  ink: '#182B31',
  ocean: '#143D46',
  mist: '#EFF5F3',
  paper: '#FFFFFF',
  paperBg: '#FAF8F3',
  muted: '#53676C',
  line: '#DCE5E3',
  pageGutter: 24,
};
