import { useCallback, useEffect, useRef, useState } from 'react';
import { useNotificationContext } from '../../components/NotificationProvider';
import { View, Text, StyleSheet, TouchableOpacity, Switch, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useUserStore } from '../../stores/userStore';
import {
  updateNotificationPreferences,
  getVerifiedNotificationPreferences,
} from '../../services/pushConsentService';
import { colors, borderRadius, travel } from '../../constants/theme';
import { hapticFeedback } from '../../utils/haptics';

interface NotificationSetting {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
}

const notificationSettings: NotificationSetting[] = [
  {
    id: 'trip_reminders',
    icon: 'airplane-outline',
    title: 'Trip Reminders',
    description: 'Get notified about upcoming trips and packing lists',
  },
  {
    id: 'deals',
    icon: 'pricetag-outline',
    title: 'Travel Deals',
    description: 'Exclusive deals and discounts on activities',
  },
  {
    id: 'itinerary_updates',
    icon: 'calendar-outline',
    title: 'Itinerary Updates',
    description: 'Changes or suggestions for your planned trips',
  },
  {
    id: 'app_updates',
    icon: 'sparkles-outline',
    title: 'New Features',
    description: 'Be the first to know about new app features',
  },
];

const defaultSettings: Record<string, boolean> = {
  trip_reminders: false,
  deals: false,
  itinerary_updates: false,
  app_updates: false,
};

export default function NotificationsScreen() {
  const router = useRouter();
  const { user, accountRevision } = useUserStore();
  useEffect(() => {
    if (!user && typeof router.replace === 'function') {
      router.replace('/(tabs)/profile');
    }
  }, [user, router]);
  if (!user) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.signedOutContainer}>
          <Text style={styles.signedOutTitle} accessibilityRole="header">
            Sign in to manage notifications
          </Text>
          <Text style={styles.signedOutBody}>
            Return to Profile to sign in and choose which trip updates you’d like to receive.
          </Text>
          <TouchableOpacity
            style={styles.signedOutButton}
            onPress={() => {
              if (typeof router.replace === 'function') {
                router.replace('/(tabs)/profile');
              } else {
                router.back();
              }
            }}
            accessibilityRole="button"
            accessibilityLabel="Return to Profile"
          >
            <Text style={styles.signedOutButtonText}>Return to Profile</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }
  return <NotificationsEditor key={`${user.id}:${accountRevision}`} />;
}

function NotificationsEditor() {
  const router = useRouter();
  const push = useNotificationContext();
  const { user, accountRevision } = useUserStore();
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const isCurrent = useCallback(
    (accountId: string) =>
      mounted.current &&
      useUserStore.getState().user?.id === accountId &&
      useUserStore.getState().accountRevision === accountRevision,
    [accountRevision]
  );
  const [settings, setSettings] = useState<Record<string, boolean>>(defaultSettings);
  const [savingSetting, setSavingSetting] = useState<string | null>(null);
  const [loadingPreferences, setLoadingPreferences] = useState(true);
  const [preferencesError, setPreferencesError] = useState<string | null>(null);
  const [loadedAccountId, setLoadedAccountId] = useState<string | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const savingRef = useRef(false);
  useEffect(() => {
    let active = true;
    const accountId = user?.id;
    setSettings(defaultSettings);
    setLoadedAccountId(null);
    setPreferencesError(null);
    setLoadingPreferences(true);
    if (!accountId) {
      setLoadingPreferences(false);
      return;
    }
    void getVerifiedNotificationPreferences(accountId)
      .then((value) => {
        if (active && isCurrent(accountId)) {
          setSettings(value);
          setLoadedAccountId(accountId);
        }
      })
      .catch(() => {
        if (active && isCurrent(accountId)) {
          setPreferencesError(
            'Your saved notification choices couldn’t be loaded. Try again before making changes.'
          );
        }
      })
      .finally(() => {
        if (active) setLoadingPreferences(false);
      });
    return () => {
      active = false;
    };
  }, [user?.id, loadAttempt, isCurrent]);

  const toggleSetting = async (id: string) => {
    const accountId = user?.id;
    if (!accountId || loadedAccountId !== accountId || savingRef.current) return;
    savingRef.current = true;
    hapticFeedback.selection();
    const previous = settings;
    const updated = { ...settings, [id]: !settings[id] };
    setSettings(updated);
    setSavingSetting(id);

    try {
      if (!accountId) throw new Error('Sign in to change notification settings.');
      await updateNotificationPreferences(accountId, updated);
      if (!isCurrent(accountId)) return;
      const current = useUserStore.getState().user;
      if (current) useUserStore.getState().setUser({ ...current, notificationSettings: updated });
    } catch (error: unknown) {
      if (!isCurrent(accountId)) return;
      setSettings(previous);
      hapticFeedback.error();
      const message = error instanceof Error ? error.message : 'Please try again.';
      Alert.alert('Couldn’t save notification settings', message);
    } finally {
      savingRef.current = false;
      if (isCurrent(accountId)) setSavingSetting(null);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            if (typeof router.canGoBack === 'function' && !router.canGoBack()) {
              router.replace?.('/(tabs)/profile');
            } else {
              router.back();
            }
          }}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Ionicons name="arrow-back" size={24} color={'#475569'} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} accessibilityRole="header">
          Notifications
        </Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionDescription}>
          Choose which notifications you'd like to receive.
        </Text>

        <View style={[styles.settingItem, { marginBottom: 16 }]}>
          <View style={styles.settingContent}>
            <Text style={styles.settingTitle}>Notifications on this device</Text>
            <Text style={styles.settingDescription}>
              Enable device notifications, then choose the updates you want below.
            </Text>
            {push.error && (
              <Text accessibilityRole="alert" style={styles.errorText}>
                {push.error}
              </Text>
            )}
          </View>
          <Switch
            value={push.enabled}
            disabled={push.isLoading || !user}
            trackColor={{
              false: colors.surface[700],
              true: colors.action.primary,
            }}
            thumbColor="#fff"
            ios_backgroundColor={colors.surface[700]}
            accessibilityLabel="Notifications on this device"
            onValueChange={(value) => {
              void (value ? push.enable() : push.disable()).catch((reason: unknown) =>
                Alert.alert(
                  'Notification settings',
                  reason instanceof Error ? reason.message : 'Please try again.'
                )
              );
            }}
          />
        </View>
        {loadingPreferences && (
          <Text
            accessibilityRole="text"
            accessibilityLiveRegion="polite"
            style={styles.settingDescription}
          >
            Loading your saved choices…
          </Text>
        )}
        {preferencesError && (
          <View style={[styles.settingItem, styles.errorBanner]}>
            <View style={styles.settingContent}>
              <Text accessibilityRole="alert" style={styles.errorText}>
                {preferencesError}
              </Text>
            </View>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Retry notification preferences"
              onPress={() => setLoadAttempt((attempt) => attempt + 1)}
              style={styles.retryButton}
            >
              <Ionicons name="refresh" size={22} color="#991B1B" />
            </TouchableOpacity>
          </View>
        )}
        <View style={styles.settingsList}>
          {notificationSettings.map((setting) => (
            <View key={setting.id} style={styles.settingItem}>
              <View style={styles.settingIconContainer}>
                <Ionicons name={setting.icon} size={20} color={colors.action.primary} />
              </View>
              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>{setting.title}</Text>
                <Text style={styles.settingDescription}>{setting.description}</Text>
              </View>
              <Switch
                value={settings[setting.id]}
                onValueChange={() => toggleSetting(setting.id)}
                trackColor={{
                  false: colors.surface[700],
                  true: colors.action.primary,
                }}
                thumbColor="#fff"
                ios_backgroundColor={colors.surface[700]}
                disabled={
                  loadingPreferences || loadedAccountId !== user?.id || savingSetting !== null
                }
                accessibilityLabel={setting.title}
                accessibilityHint={setting.description}
              />
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: travel.paperBg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#182B31',
    flexShrink: 1,
    textAlign: 'center',
    marginHorizontal: 8,
  },
  scrollContent: {
    padding: 24,
  },
  sectionDescription: {
    fontSize: 15,
    color: '#475569',
    lineHeight: 22,
    marginBottom: 24,
  },
  settingsList: {
    gap: 16,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingVertical: 20,
    paddingHorizontal: 12,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  settingIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FFF5F4',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  settingContent: {
    flex: 1,
    marginRight: 12,
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 14,
    color: travel.muted,
    lineHeight: 21,
  },
  errorBanner: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    marginBottom: 16,
  },
  errorText: {
    fontSize: 14,
    color: '#991B1B',
    lineHeight: 20,
    marginTop: 4,
    fontWeight: '600',
  },
  retryButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signedOutContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 12,
  },
  signedOutTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0f172a',
    textAlign: 'center',
  },
  signedOutBody: {
    fontSize: 15,
    color: '#475569',
    textAlign: 'center',
    lineHeight: 22,
  },
  signedOutButton: {
    marginTop: 8,
    minHeight: 48,
    paddingHorizontal: 24,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.action.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  signedOutButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#ffffff',
  },
});
