import { ExpoConfig, ConfigContext } from 'expo/config';

// Keep this guard in app.config.ts: Expo evaluates this file without installing
// a TypeScript loader for its imports.
export const QA_SUPABASE_PROJECT_REF = 'omovikloadpvzijoaqus';
export const QA_API_ORIGIN =
  'https://faroway-git-verify-staging-readiness-20261018-testimonio.vercel.app';

export function assertQaBuildEnvironment(env: Record<string, string | undefined>): void {
  if (env.EXPO_PUBLIC_MOBILE_QA !== '1') return;
  if (env.EAS_BUILD_PROFILE === 'production') {
    throw new Error('QA mode cannot be used in a production store build.');
  }
  if (env.EXPO_PUBLIC_SUPABASE_URL !== `https://${QA_SUPABASE_PROJECT_REF}.supabase.co`) {
    throw new Error('Mobile QA requires the isolated Faroway staging database.');
  }
  if (env.EXPO_PUBLIC_API_URL !== QA_API_ORIGIN) {
    throw new Error('Mobile QA requires the explicitly configured staging API origin.');
  }
  const key = env.EXPO_PUBLIC_QA_SUPABASE_ANON_KEY;
  if (!key) {
    throw new Error('Mobile QA requires the staging public Supabase key.');
  }
  try {
    const payload = JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString());
    if (payload.ref !== QA_SUPABASE_PROJECT_REF || payload.role !== 'anon') throw new Error();
  } catch {
    throw new Error('Mobile QA public key must belong to the isolated staging project.');
  }
}

const EAS_PROJECT_ID = 'b4813d98-52ec-4985-a462-3d30a7f681b9';

export default ({ config }: ConfigContext): ExpoConfig => {
  assertQaBuildEnvironment(process.env);
  const qa = process.env.EXPO_PUBLIC_MOBILE_QA === '1';
  if (
    process.env.EXPO_PUBLIC_TEST_LOGIN === 'true' &&
    (process.env.EAS_BUILD_PROFILE === 'production' || process.env.NODE_ENV === 'production')
  ) {
    throw new Error('Local test login cannot be enabled in a release build');
  }
  const googleIosUrlScheme = process.env.EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME;
  const plugins: NonNullable<ExpoConfig['plugins']> = [
    'expo-router',
    [
      'expo-font',
      {
        fonts: [
          './assets/fonts/PlusJakartaSans-Regular.ttf',
          './assets/fonts/PlusJakartaSans-Medium.ttf',
          './assets/fonts/PlusJakartaSans-SemiBold.ttf',
          './assets/fonts/PlusJakartaSans-Bold.ttf',
          './assets/fonts/PlusJakartaSans-ExtraBold.ttf',
          './assets/fonts/PlayfairDisplay-SemiBold.ttf',
          './assets/fonts/PlayfairDisplay-Bold.ttf',
          './assets/fonts/PlayfairDisplay-BoldItalic.ttf',
        ],
      },
    ],
    [
      'expo-splash-screen',
      {
        image: './assets/splash-icon.png',
        backgroundColor: '#143D46',
        imageWidth: 200,
      },
    ],
    ['expo-secure-store', { configureFaceIDPermission: false }],
    'expo-apple-authentication',
    './plugins/withIsolatedAppLinks',
    './plugins/withIosDeploymentTarget',
    ...(googleIosUrlScheme
      ? ([
          [
            '@react-native-google-signin/google-signin',
            {
              iosUrlScheme: googleIosUrlScheme,
            },
          ],
        ] as NonNullable<ExpoConfig['plugins']>)
      : []),
    ...(googleIosUrlScheme ? ['./plugins/withGoogleSignInModules'] : []),
    [
      'expo-notifications',
      {
        icon: './assets/notification-icon.png',
        color: '#C03A31',
        sounds: [],
        defaultChannel: 'default',
      },
    ],
  ];

  return {
    ...config,
    name: qa ? 'Faroway QA' : 'Faroway',
    slug: 'faroway',
    owner: 'testimonio',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'light',
    scheme: qa ? 'faroway-qa' : 'faroway',
    splash: {
      image: './assets/splash.png',
      resizeMode: 'contain',
      backgroundColor: '#143D46',
    },
    assetBundlePatterns: ['**/*'],
    ios: {
      supportsTablet: true,
      bundleIdentifier: qa ? 'ai.faroway.app.qa' : 'ai.faroway.app',
      usesAppleSignIn: true,
      ...(process.env.EXPO_PUBLIC_APP_STORE_URL
        ? { appStoreUrl: process.env.EXPO_PUBLIC_APP_STORE_URL }
        : {}),
      config: {
        usesNonExemptEncryption: false,
      },
    },
    android: {
      adaptiveIcon: {
        foregroundImage: './assets/adaptive-icon.png',
        backgroundColor: '#C03A31',
      },
      package: qa ? 'ai.faroway.app.qa' : 'ai.faroway.app',
      ...(process.env.EXPO_PUBLIC_PLAY_STORE_URL
        ? { playStoreUrl: process.env.EXPO_PUBLIC_PLAY_STORE_URL }
        : {}),
      ...(process.env.GOOGLE_SERVICES_JSON
        ? { googleServicesFile: process.env.GOOGLE_SERVICES_JSON }
        : {}),
      blockedPermissions: [
        'android.permission.READ_EXTERNAL_STORAGE',
        'android.permission.WRITE_EXTERNAL_STORAGE',
        'android.permission.SYSTEM_ALERT_WINDOW',
      ],
    },
    web: {
      favicon: './assets/favicon.png',
      bundler: 'metro',
    },
    plugins,
    experiments: {
      typedRoutes: true,
    },
    extra: {
      // These will be populated from .env or EAS secrets
      supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
      supabaseAnonKey:
        process.env.EXPO_PUBLIC_MOBILE_QA === '1'
          ? process.env.EXPO_PUBLIC_QA_SUPABASE_ANON_KEY
          : process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
      apiUrl: process.env.EXPO_PUBLIC_API_URL,
      eas: {
        projectId: EAS_PROJECT_ID,
      },
    },
  };
};
