import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Platform } from 'react-native';
import { colors, fontFamilies, fontWeightForPlatform } from '../../constants/theme';
import { FontScaleText } from '../../lib/fontScaleEpoch';

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, 8);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.action.primary,
        tabBarInactiveTintColor: colors.surface[600],
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopColor: '#e2e8f0',
          borderTopWidth: 1,
          paddingTop: 8,
          paddingBottom: bottomPadding,
          minHeight: 64 + bottomPadding,
          ...Platform.select({
            web: { boxShadow: '0 -2px 8px rgba(0, 0, 0, 0.06)' },
            default: {
              shadowColor: '#000',
              shadowOffset: { width: 0, height: -2 },
              shadowOpacity: 0.06,
              shadowRadius: 8,
              elevation: 4,
            },
          }),
        },
        tabBarLabel: ({ color, children }) => (
          <FontScaleText
            numberOfLines={1}
            maxFontSizeMultiplier={1.3}
            style={{
              color,
              fontFamily: fontFamilies.sansSemiBold,
              fontSize: 12,
              fontWeight: fontWeightForPlatform('600'),
              textAlign: 'center',
            }}
          >
            {children}
          </FontScaleText>
        ),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Explore',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="compass-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="trips"
        options={{
          title: 'My Trips',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="map-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
